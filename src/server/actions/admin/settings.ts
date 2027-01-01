"use server";

import { updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { TAGS } from "@/server/data/public/shared";
import { withCurrentPositioning } from "@/server/data/public/settings";
import { normalizeSettings, siteSettingsSchema, type SettingsSection, type SiteSettings } from "@/lib/validation/settings";
import { failure, zodFieldErrors, type ActionResult } from "./result";

const ACTIONS: Record<SettingsSection, string> = {
  general: "settings.update",
  seo: "settings.seo",
  visibility: "settings.seo",
  business: "settings.business",
  pricing: "settings.pricing",
  ads: "settings.ads",
};

/**
 * The general, SEO and Google pages edit one document. Each only writes its own
 * part, so a page left open elsewhere cannot overwrite the others.
 */
export async function saveSettings(values: unknown, section: SettingsSection): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const parsed = siteSettingsSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const db = getDb();
    const [row] = await db.select().from(settings).where(eq(settings.key, "site")).limit(1);
    const stored = normalizeSettings(row?.value);
    const { seo, business, pricing, ads } = parsed.data;
    const value: SiteSettings = {
      general: { ...parsed.data, seo: stored.seo, business: stored.business, pricing: stored.pricing, ads: stored.ads },
      seo: { ...stored, seo: { ...stored.seo, title: seo.title, description: seo.description, ogImage: seo.ogImage, pages: seo.pages } },
      business: { ...stored, business, seo: { ...stored.seo, verification: seo.verification } },
      visibility: { ...stored, seo: { ...stored.seo, ai: seo.ai, schemas: seo.schemas, customJsonLd: seo.customJsonLd } },
      pricing: { ...stored, pricing },
      ads: { ...stored, ads },
    }[section];
    await db
      .insert(settings)
      .values({ key: "site", value, updatedById: user.id })
      .onConflictDoUpdate({ target: settings.key, set: { value, updatedById: user.id } });
    await logActivity({ userId: user.id, action: ACTIONS[section], resourceType: "settings", resourceId: "site" });
    updateTag(TAGS.settings);
    return { ok: true, message: "Paramètres enregistrés." };
  } catch (e) {
    return failure(e);
  }
}

export async function loadSettingsForEdit() {
  await requireAdmin();
  const [row] = await getDb().select().from(settings).where(eq(settings.key, "site")).limit(1);
  return withCurrentPositioning(normalizeSettings(row?.value));
}
