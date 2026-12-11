/**
 * Resilient Neon connections, shared by the app (src/db) and the CLI scripts.
 *
 * - Ordinary queries go over Neon's HTTP driver: one HTTPS request per query,
 *   no long-lived WebSocket, retried when the connection itself fails
 *   (network blip, compute waking up after being idle).
 * - Interactive transactions need a session, so they use the WebSocket pool;
 *   a transaction whose connection drops is rolled back by Postgres and retried.
 */
import { neon, neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleWs } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

const RETRIES = 4;
const RETRY_STATUS = new Set([502, 503, 504]);
const CONNECTION_CODES = /ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|EPIPE|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET|UND_ERR_HEADERS_TIMEOUT/;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const backoff = (attempt: number) => 250 * 2 ** attempt + Math.floor(Math.random() * 150);

/** True for failures that happened while reaching the database, not SQL errors. */
export function isConnectionError(error: unknown): boolean {
  let cur: unknown = error;
  for (let i = 0; i < 6 && cur; i++) {
    if (typeof cur !== "object") return false;
    const e = cur as { code?: unknown; message?: unknown; type?: unknown; name?: unknown; cause?: unknown; error?: unknown };
    // Postgres errors carry a 5-character SQLSTATE: never retry those (except "connection failure" classes).
    if (typeof e.code === "string" && /^[0-9A-Z]{5}$/.test(e.code)) return e.code.startsWith("08") || e.code === "57P01";
    if (typeof e.code === "string" && CONNECTION_CODES.test(e.code)) return true;
    if (e.type === "error" || e.name === "ErrorEvent") return true; // WebSocket ErrorEvent
    const msg = typeof e.message === "string" ? e.message : "";
    if (/fetch failed|socket hang up|network|websocket|connection terminated|terminated unexpectedly|timeout/i.test(msg)) return true;
    cur = e.cause ?? e.error;
  }
  return false;
}

/**
 * An HTTP error response from Neon that did not come from running the SQL:
 * proxy / compute unavailable (e.g. waking up), or a connection-class SQLSTATE.
 * Ordinary SQL errors (syntax, constraint, missing table…) are never retried.
 */
async function isTransientResponse(res: Response): Promise<boolean> {
  if (res.ok) return false;
  if (RETRY_STATUS.has(res.status)) return true;
  try {
    const body = (await res.clone().json()) as { code?: unknown; message?: unknown };
    const code = typeof body.code === "string" ? body.code : "";
    if (/^[0-9A-Z]{5}$/.test(code)) return code.startsWith("08") || code === "57P01" || code === "57P03" || code === "53300";
    const msg = typeof body.message === "string" ? body.message : "";
    return /compute|connect|timeout|timed out|terminat|unavailable|overload|too many/i.test(msg);
  } catch {
    return res.status >= 500;
  }
}

/** fetch that retries only when the request never ran on Postgres. */
const retryingFetch: typeof fetch = async (input, init) => {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(input, init);
      if (attempt < RETRIES && (await isTransientResponse(res))) {
        await sleep(backoff(attempt));
        continue;
      }
      return res;
    } catch (error) {
      if (attempt >= RETRIES || !isConnectionError(error)) throw error;
      await sleep(backoff(attempt));
    }
  }
};
neonConfig.fetchFunction = retryingFetch;

export function createHttpDb(url: string) {
  return drizzleHttp({ client: neon(url), schema, casing: "snake_case" });
}

export function createPool(url: string, max = 5) {
  const pool = new Pool({ connectionString: url, max, connectionTimeoutMillis: 15_000 });
  // An idle client dropped by the server must not crash the process.
  pool.on("error", (err: Error) => console.warn("[db] idle connection closed:", err.message));
  return pool;
}

export function createTxDb(pool: Pool) {
  return drizzleWs({ client: pool, schema, casing: "snake_case" });
}

export type HttpDatabase = ReturnType<typeof createHttpDb>;
export type TxDatabase = ReturnType<typeof createTxDb>;
export type Tx = Parameters<Parameters<TxDatabase["transaction"]>[0]>[0];

/** Runs fn in a transaction, retrying the whole transaction if the connection fails. */
export async function retryTransaction<T>(db: TxDatabase, fn: (tx: Tx) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await db.transaction(fn);
    } catch (error) {
      if (attempt >= RETRIES - 1 || !isConnectionError(error)) throw error;
      await sleep(backoff(attempt));
    }
  }
}
