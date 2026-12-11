/**
 * Creates (or resets the password of) an administrator.
 *
 *   pnpm admin:create
 *
 * Reads ADMIN_EMAIL / ADMIN_NAME / ADMIN_PASSWORD from the environment when
 * present, otherwise prompts interactively. Nothing is hardcoded.
 */
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { scriptDb, schema } from "./db";

async function main() {
  const rl = createInterface({ input: stdin, output: stdout });
  const ask = async (q: string, fallback?: string) => fallback ?? (await rl.question(q)).trim();

  const email = (await ask("Admin email: ", process.env.ADMIN_EMAIL)).toLowerCase();
  const name = await ask("Admin name: ", process.env.ADMIN_NAME);
  const password = await ask("Password (min. 12 characters): ", process.env.ADMIN_PASSWORD);
  rl.close();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email.");
  if (!name) throw new Error("Name is required.");
  if (password.length < 12) throw new Error("Password must contain at least 12 characters.");

  const { db, pool } = scriptDb();
  const passwordHash = await bcrypt.hash(password, 12);
  const [existing] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
  if (existing) {
    await db.update(schema.users).set({ name, passwordHash }).where(eq(schema.users.id, existing.id));
    console.log(`✔ Administrator updated: ${email}`);
  } else {
    await db.insert(schema.users).values({ email, name, passwordHash });
    console.log(`✔ Administrator created: ${email}`);
  }
  await pool.end();
}

/** Prints the underlying driver error (Drizzle wraps it as "Failed query"). Never prints the password. */
function describe(e: unknown): string {
  const parts: string[] = [];
  let cur: unknown = e;
  for (let i = 0; i < 5 && cur; i++) {
    const err = cur as { message?: string; code?: string; cause?: unknown };
    const msg = (err.message ?? String(cur)).split("\nparams:")[0];
    parts.push(err.code ? `${msg} [${err.code}]` : msg);
    cur = err.cause;
  }
  return parts.join("\n  ↳ ");
}

main().catch((e) => {
  console.error("✖", describe(e));
  process.exit(1);
});
