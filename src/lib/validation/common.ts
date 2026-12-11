import { z } from "zod";

/**
 * Validation messages are translation keys (see messages/*.json → "validation").
 * Client forms translate them; the server only ever returns the keys.
 */
export const V = {
  required: "required",
  email: "email",
  url: "url",
  tooShort: "tooShort",
  tooLong: "tooLong",
  consent: "consent",
  services: "services",
  invalid: "invalid",
} as const;

export const reqString = (max: number, min = 1) =>
  z.string().trim().min(min, { error: min > 1 ? V.tooShort : V.required }).max(max, { error: V.tooLong });

export const optString = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: V.tooLong })
    .optional()
    .transform((v) => (v ? v : undefined));

export const httpUrl = z
  .string()
  .trim()
  .max(500, { error: V.tooLong })
  .refine(
    (v) => {
      try {
        const u = new URL(v);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { error: V.url },
  );

export const optUrl = z
  .union([z.literal(""), httpUrl])
  .optional()
  .transform((v) => (v ? v : undefined));

export const emailField = z.string().trim().toLowerCase().max(254, { error: V.tooLong }).pipe(z.email({ error: V.email }));

export const slugField = z
  .string()
  .trim()
  .min(1, { error: V.required })
  .max(150, { error: V.tooLong })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: V.invalid });

export const uuidField = z.uuid();
export const publishStatus = z.enum(["draft", "published"]);

/** Honeypot: must stay empty. Bots that fill every field are silently dropped. */
export const honeypot = z.string().max(0).optional();
