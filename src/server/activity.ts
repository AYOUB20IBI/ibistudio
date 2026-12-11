import "server-only";
import { getDb } from "@/db";
import { activityLogs } from "@/db/schema";

type Meta = Record<string, string | number | boolean | null>;

const FORBIDDEN_KEYS = /pass|token|secret|hash|signature|cookie|authorization/i;

/** Never throws: logging must not break the operation being logged. */
export async function logActivity(entry: {
  userId: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Meta;
}) {
  try {
    const metadata = entry.metadata
      ? Object.fromEntries(
          Object.entries(entry.metadata)
            .filter(([k]) => !FORBIDDEN_KEYS.test(k))
            .map(([k, v]) => [k, typeof v === "string" ? v.slice(0, 200) : v]),
        )
      : null;
    await getDb().insert(activityLogs).values({
      userId: entry.userId,
      action: entry.action,
      resourceType: entry.resourceType,
      resourceId: entry.resourceId ?? null,
      metadata,
    });
  } catch (error) {
    console.error("[activity] failed to log", entry.action, error instanceof Error ? error.message : error);
  }
}
