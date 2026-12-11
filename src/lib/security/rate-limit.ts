import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { headers } from "next/headers";
import { createHash } from "node:crypto";

type Bucket = "quote" | "contact" | "login" | "upload";

const LIMITS: Record<Bucket, { tokens: number; window: `${number} ${"s" | "m" | "h"}` }> = {
  quote: { tokens: 3, window: "10 m" },
  contact: { tokens: 5, window: "10 m" },
  login: { tokens: 5, window: "15 m" },
  upload: { tokens: 60, window: "10 m" },
};

let redis: Redis | null | undefined;
const limiters = new Map<Bucket, Ratelimit>();

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  redis = url && token ? new Redis({ url, token }) : null;
  if (!redis) console.warn("[rate-limit] Upstash is not configured: rate limiting is disabled.");
  return redis;
}

function getLimiter(bucket: Bucket): Ratelimit | null {
  const client = getRedis();
  if (!client) return null;
  let limiter = limiters.get(bucket);
  if (!limiter) {
    const { tokens, window } = LIMITS[bucket];
    limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(tokens, window),
      prefix: `ibis:rl:${bucket}`,
      analytics: false,
    });
    limiters.set(bucket, limiter);
  }
  return limiter;
}

export function hashValue(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "unknown";
}

/** Returns true when the request is allowed. Fails open if Redis is unreachable. */
export async function rateLimit(bucket: Bucket, identifier?: string): Promise<boolean> {
  const limiter = getLimiter(bucket);
  if (!limiter) return true;
  const id = hashValue(identifier ?? (await clientIp()));
  try {
    const { success } = await limiter.limit(id);
    return success;
  } catch (error) {
    console.error("[rate-limit] Upstash error", error instanceof Error ? error.message : error);
    return true;
  }
}
