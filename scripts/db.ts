import { config } from "dotenv";
import { createHttpDb, createPool, createTxDb, retryTransaction, type Tx } from "../src/db/connection";
import * as schema from "../src/db/schema";

config({ path: ".env.local" });
config();

/**
 * Database access for CLI scripts: HTTP driver for queries (retried on connection
 * errors), WebSocket pool only for transactions. Call pool.end() when done.
 */
export function scriptDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is missing (set it in .env.local).");
    process.exit(1);
  }
  const db = createHttpDb(url);
  const pool = createPool(url, 2);
  const txDb = createTxDb(pool);
  const transaction = <T>(fn: (tx: Tx) => Promise<T>) => retryTransaction(txDb, fn);
  return { db, pool, transaction };
}

export { schema };
