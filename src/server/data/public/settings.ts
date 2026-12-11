import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { DEFAULT_SETTINGS, normalizeSettings, type SiteSettings } from "@/lib/validation/settings";
import { hasDatabase, TAGS } from "./shared";

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  if (!hasDatabase()) return DEFAULT_SETTINGS;
  const [row] = await getDb().select().from(settings).where(eq(settings.key, "site")).limit(1);
  return normalizeSettings(row?.value);
}

/** Copyright year, cached so prerendering never reads the clock directly. */
export async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
