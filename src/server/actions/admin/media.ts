"use server";

import { updateTag } from "next/cache";
import { and, eq, inArray, or, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, transaction } from "@/db";
import { media, posts, projectImages, projects, settings, testimonials } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { TAGS } from "@/server/data/public/shared";
import { getCloudinary, MEDIA_FOLDER, UPLOAD_RULES, type UploadKind } from "@/lib/cloudinary";
import { externalMediaSchema, mediaUpdateSchema } from "@/lib/validation/admin";
import { listMediaAdmin, type MediaItem } from "@/server/data/admin/queries";
import { failure, zodFieldErrors, type ActionResult } from "./result";

const registerSchema = z.object({
  publicId: z.string().min(1).max(255),
  kind: z.enum(["image", "video", "document"]),
  originalFilename: z.string().max(255).optional(),
});

/**
 * Records an upload after verifying it on Cloudinary with the Admin API:
 * the client cannot forge URL, size or format.
 */
export async function registerMedia(input: unknown): Promise<ActionResult<MediaItem>> {
  try {
    const user = await requireAdmin();
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Fichier invalide." };
    const { publicId, kind } = parsed.data;
    if (!publicId.startsWith(`${MEDIA_FOLDER}/${kind}/`)) return { ok: false, error: "Dossier non autorisé." };

    const cloudinary = getCloudinary();
    const resourceType = kind === "video" ? "video" : "image";
    const res = (await cloudinary.api.resource(publicId, { resource_type: resourceType })) as {
      secure_url: string;
      format: string;
      bytes: number;
      width?: number;
      height?: number;
    };
    const rules = UPLOAD_RULES[kind as UploadKind];
    const format = (res.format ?? "").toLowerCase();
    if (!(rules.formats as readonly string[]).includes(format) || res.bytes > rules.maxBytes) {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true }).catch(() => undefined);
      return { ok: false, error: "Format ou taille non autorisé." };
    }

    const [row] = await getDb()
      .insert(media)
      .values({
        source: "cloudinary",
        kind,
        publicId,
        url: res.secure_url,
        format,
        bytes: res.bytes,
        width: res.width ?? null,
        height: res.height ?? null,
        originalFilename: parsed.data.originalFilename?.slice(0, 255) ?? null,
        createdById: user.id,
      })
      .onConflictDoUpdate({ target: media.publicId, set: { url: res.secure_url, bytes: res.bytes } })
      .returning();
    await logActivity({ userId: user.id, action: "media.upload", resourceType: "media", resourceId: row.id, metadata: { format, bytes: res.bytes } });
    return { ok: true, data: row, message: "Fichier ajouté." };
  } catch (e) {
    return failure(e);
  }
}

export async function addExternalMedia(values: unknown): Promise<ActionResult<MediaItem>> {
  try {
    const user = await requireAdmin();
    const parsed = externalMediaSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "URL invalide (https requis).", fieldErrors: zodFieldErrors(parsed.error) };
    const [row] = await getDb()
      .insert(media)
      .values({ source: "external", kind: "image", url: parsed.data.url, altFr: parsed.data.altFr || null, altEn: parsed.data.altEn || null, createdById: user.id })
      .returning();
    await logActivity({ userId: user.id, action: "media.external", resourceType: "media", resourceId: row.id });
    return { ok: true, data: row, message: "Image externe ajoutée." };
  } catch (e) {
    return failure(e);
  }
}

export async function updateMediaAlt(id: string, values: unknown): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const parsed = mediaUpdateSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Texte alternatif trop long." };
    await getDb().update(media).set({ altFr: parsed.data.altFr || null, altEn: parsed.data.altEn || null }).where(eq(media.id, id));
    await logActivity({ userId: user.id, action: "media.update", resourceType: "media", resourceId: id });
    return { ok: true, message: "Média mis à jour." };
  } catch (e) {
    return failure(e);
  }
}

/**
 * Safe deletion: refused while a published project, article, testimonial or the
 * site settings use the file. References held by drafts are removed first.
 */
export async function deleteMedia(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const db = getDb();
    const [item] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!item) return { ok: false, error: "Média introuvable." };
    const url = item.url;

    const [publishedProjects, publishedPosts, usedTestimonials, [settingsUse]] = await Promise.all([
      db
        .selectDistinct({ id: projects.id })
        .from(projects)
        .leftJoin(projectImages, eq(projectImages.projectId, projects.id))
        .where(and(eq(projects.status, "published"), or(eq(projects.coverImage, url), eq(projectImages.url, url), eq(projectImages.mediaId, id)))),
      db.select({ id: posts.id }).from(posts).where(and(eq(posts.status, "published"), eq(posts.coverImage, url))),
      db.select({ id: testimonials.id }).from(testimonials).where(and(eq(testimonials.status, "published"), eq(testimonials.avatarUrl, url))),
      db.select({ n: sql<number>`count(*)::int` }).from(settings).where(sql`${settings.value}::text like ${"%" + url + "%"}`),
    ]);
    const blockers = [
      publishedProjects.length && `${publishedProjects.length} projet(s) publié(s)`,
      publishedPosts.length && `${publishedPosts.length} article(s) publié(s)`,
      usedTestimonials.length && `${usedTestimonials.length} témoignage(s) publié(s)`,
      settingsUse.n > 0 && "les paramètres du site",
    ].filter(Boolean);
    if (blockers.length) {
      return { ok: false, error: `Fichier utilisé par ${blockers.join(", ")}. Retirez-le d’abord de ces contenus.` };
    }

    await transaction(async (tx) => {
      await tx.update(projects).set({ coverImage: null }).where(eq(projects.coverImage, url));
      await tx.delete(projectImages).where(or(eq(projectImages.url, url), eq(projectImages.mediaId, id)));
      await tx.update(posts).set({ coverImage: null }).where(eq(posts.coverImage, url));
      await tx.update(testimonials).set({ avatarUrl: null }).where(eq(testimonials.avatarUrl, url));
      await tx.delete(media).where(eq(media.id, id));
    });

    if (item.source === "cloudinary" && item.publicId) {
      await getCloudinary()
        .uploader.destroy(item.publicId, { resource_type: item.kind === "video" ? "video" : "image", invalidate: true })
        .catch((e: unknown) => console.error("[media] cloudinary destroy failed", e instanceof Error ? e.message : e));
    }
    await logActivity({ userId: user.id, action: "media.delete", resourceType: "media", resourceId: id, metadata: { format: item.format } });
    updateTag(TAGS.projects);
    updateTag(TAGS.posts);
    return { ok: true, message: "Média supprimé." };
  } catch (e) {
    return failure(e);
  }
}

/** Paged listing for the media picker dialog. */
export async function pickMedia(input: { q?: string; kind?: string; page?: number }): Promise<ActionResult<{ rows: MediaItem[]; total: number }>> {
  try {
    const q = z
      .object({ q: z.string().max(120).optional(), kind: z.enum(["image", "video", "document"]).optional(), page: z.number().int().min(1).max(1000).optional() })
      .parse(input);
    const res = await listMediaAdmin({ q: q.q ?? "", page: q.page ?? 1, dir: "desc", filters: { kind: q.kind }, pageSize: 24 });
    return { ok: true, data: { rows: res.rows, total: res.total } };
  } catch (e) {
    return failure(e);
  }
}

export async function getMediaByIds(ids: string[]): Promise<MediaItem[]> {
  await requireAdmin();
  if (!ids.length) return [];
  return getDb().select().from(media).where(inArray(media.id, ids.slice(0, 50)));
}
