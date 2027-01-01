"use server";

import { updateTag } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { transaction } from "@/db";
import { postTranslations, projectImages, projectTranslations } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { TAGS } from "@/server/data/public/shared";
import { failure, type ActionResult } from "./result";

const alt = z.string().trim().max(255);
const altsSchema = z
  .array(z.object({ kind: z.enum(["project", "gallery", "post"]), id: z.uuid(), altFr: alt, altEn: alt }))
  .min(1)
  .max(200);

/** Saves the alternative texts edited on the SEO images page, all or nothing. */
export async function saveImageAlts(values: unknown): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const parsed = altsSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Texte alternatif trop long (255 caractères max.)." };
    await transaction(async (tx) => {
      for (const { kind, id, altFr, altEn } of parsed.data) {
        if (kind === "gallery") {
          await tx.update(projectImages).set({ altFr: altFr || null, altEn: altEn || null }).where(eq(projectImages.id, id));
          continue;
        }
        for (const [locale, text] of [["fr", altFr], ["en", altEn]] as const) {
          const coverAlt = text || null;
          if (kind === "project") await tx.update(projectTranslations).set({ coverAlt }).where(and(eq(projectTranslations.projectId, id), eq(projectTranslations.locale, locale)));
          else await tx.update(postTranslations).set({ coverAlt }).where(and(eq(postTranslations.postId, id), eq(postTranslations.locale, locale)));
        }
      }
    });
    await logActivity({ userId: user.id, action: "media.alts", resourceType: "media", metadata: { images: parsed.data.length } });
    updateTag(TAGS.projects);
    updateTag(TAGS.posts);
    return { ok: true, message: `${parsed.data.length} image(s) mise(s) à jour.` };
  } catch (e) {
    return failure(e);
  }
}
