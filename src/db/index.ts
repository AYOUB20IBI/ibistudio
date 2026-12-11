import "server-only";
import { createHttpDb, createPool, createTxDb, retryTransaction, type HttpDatabase, type Tx, type TxDatabase } from "./connection";
import * as schema from "./schema";

export type Database = HttpDatabase;
export type { Tx };

const globalForDb = globalThis as unknown as { __ibisDb?: Database; __ibisTxDb?: TxDatabase };

function url() {
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error("DATABASE_URL is not configured.");
  return value;
}

/**
 * Database for ordinary queries (HTTP driver, retried on connection errors).
 * Lazily created so builds without DATABASE_URL don't crash at import time.
 */
export function getDb(): Database {
  globalForDb.__ibisDb ??= createHttpDb(url());
  return globalForDb.__ibisDb;
}

/** Interactive transaction over the WebSocket pool, retried as a whole if the connection drops. */
export function transaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  globalForDb.__ibisTxDb ??= createTxDb(createPool(url()));
  return retryTransaction(globalForDb.__ibisTxDb, fn);
}

export { schema };
