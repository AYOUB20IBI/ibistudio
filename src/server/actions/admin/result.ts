import "server-only";
import { z } from "zod";
import { UnauthorizedError } from "@/server/auth/guard";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

function pgCode(error: unknown): string | undefined {
  let e: unknown = error;
  for (let i = 0; i < 4 && e && typeof e === "object"; i++) {
    const code = (e as { code?: unknown }).code;
    if (typeof code === "string") return code;
    e = (e as { cause?: unknown }).cause;
  }
  return undefined;
}

/** Maps unknown errors to safe French messages (never leaks internals). */
export function failure(error: unknown): ActionResult<never> {
  if (error instanceof UnauthorizedError) return { ok: false, error: "Session expirée. Merci de vous reconnecter." };
  const code = pgCode(error);
  if (code === "23505") return { ok: false, error: "Une valeur unique existe déjà (slug, clé ou e-mail)." };
  if (code === "23503") return { ok: false, error: "Cet élément est utilisé ailleurs et ne peut pas être modifié ainsi." };
  console.error("[admin action]", error instanceof Error ? error.message : error);
  return { ok: false, error: "Une erreur est survenue. Merci de réessayer." };
}
