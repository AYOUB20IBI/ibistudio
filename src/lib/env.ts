import "server-only";
import { z } from "zod";

/**
 * Server environment. Optional integrations are validated lazily so the build
 * never requires production credentials it does not actually use.
 */
const schema = z.object({
  DATABASE_URL: z.string().url().optional(),
  AUTH_SECRET: z.string().min(16).optional(),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  CONTACT_EMAIL: z.string().email().optional(),
  EMAIL_FROM: z.string().min(3).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

function emptyToUndefined(source: NodeJS.ProcessEnv) {
  return Object.fromEntries(
    Object.entries(source).map(([k, v]) => [k, v === "" ? undefined : v]),
  );
}

const parsed = schema.safeParse(emptyToUndefined(process.env));
if (!parsed.success) {
  console.error(
    "[env] Invalid environment variables:",
    parsed.error.issues.map((i) => i.path.join(".")).join(", "),
  );
}

export const env = parsed.success ? parsed.data : ({} as z.infer<typeof schema>);

export function requireEnv<K extends keyof typeof env>(key: K): NonNullable<(typeof env)[K]> {
  const value = env[key];
  if (value === undefined || value === null) {
    throw new Error(`Missing environment variable: ${String(key)}`);
  }
  return value as NonNullable<(typeof env)[K]>;
}

export const integrations = {
  cloudinary: Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
  ),
  resend: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
  upstash: Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN),
};
