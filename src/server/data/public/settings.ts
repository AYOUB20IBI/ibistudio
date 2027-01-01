import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import type { Locale } from "@/i18n/routing";
import { locales } from "@/i18n/routing";
import frMessages from "../../../../messages/fr.json";
import enMessages from "../../../../messages/en.json";
import { DEFAULT_SETTINGS, normalizeSettings, type SiteSettings } from "@/lib/validation/settings";
import { hasDatabase, TAGS } from "./shared";

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  if (!hasDatabase()) return withCurrentPositioning(DEFAULT_SETTINGS);
  const [row] = await getDb().select().from(settings).where(eq(settings.key, "site")).limit(1);
  return withCurrentPositioning(normalizeSettings(row?.value));
}

/**
 * The stored site texts still hold the original defaults, which advertise logos
 * and visual identities. Untouched defaults are shown as the current IT copy;
 * anything edited in the back office always wins.
 */
export function withCurrentPositioning(site: SiteSettings): SiteSettings {
  const copy: Record<Locale, typeof frMessages.site> = { fr: frMessages.site, en: enMessages.site };
  const next = structuredClone(site);
  for (const l of locales) {
    if (site.seo.title[l] === DEFAULT_SETTINGS.seo.title[l]) next.seo.title[l] = copy[l].title;
    if (site.seo.description[l] === DEFAULT_SETTINGS.seo.description[l]) next.seo.description[l] = copy[l].description;
    if (site.description[l] === DEFAULT_SETTINGS.description[l]) next.description[l] = copy[l].about;
    if (!site.seo.ai.summary[l]) next.seo.ai.summary[l] = copy[l].aiSummary;
    if (site.slogan[l] === DEFAULT_SETTINGS.slogan[l]) next.slogan[l] = copy[l].slogan;
  }
  return next;
}

/** Copyright year, cached so prerendering never reads the clock directly. */
export async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
