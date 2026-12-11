"use server";

import { updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { TAGS } from "@/server/data/public/shared";
import { normalizeSettings, siteSettingsSchema } from "@/lib/validation/settings";
import { failure, zodFieldErrors, type ActionResult } from "./result";

/** Saves the full settings document (SEO and general pages share it). */
export async function saveSettings(values: unknown, section: "general" | "seo"): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const parsed = siteSettingsSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const db = getDb();
    await db
      .insert(settings)
      .values({ key: "site", value: parsed.data, updatedById: user.id })
      .onConflictDoUpdate({ target: settings.key, set: { value: parsed.data, updatedById: user.id } });
    await logActivity({ userId: user.id, action: section === "seo" ? "settings.seo" : "settings.update", resourceType: "settings", resourceId: "site" });
    updateTag(TAGS.settings);
    return { ok: true, message: "Paramètres enregistrés." };
  } catch (e) {
    return failure(e);
  }
}

export async function loadSettingsForEdit() {
  await requireAdmin();
  const [row] = await getDb().select().from(settings).where(eq(settings.key, "site")).limit(1);
  return normalizeSettings(row?.value);
}
