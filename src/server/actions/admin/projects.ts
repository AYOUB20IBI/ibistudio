"use server";

import { updateTag } from "next/cache";
import { eq, inArray } from "drizzle-orm";
import { getDb, transaction } from "@/db";
import { projectImages, projectTechnologies, projectTranslations, projects, technologies } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { TAGS } from "@/server/data/public/shared";
import { projectSchema } from "@/lib/validation/admin";
import { slugify } from "@/lib/utils";
import { failure, zodFieldErrors, type ActionResult } from "./result";

function invalidate() {
  updateTag(TAGS.projects);
}

export async function saveProject(id: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAdmin();
    const parsed = projectSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const v = parsed.data;

    const savedId = await transaction(async (tx) => {
      const existing = id
        ? (await tx.select({ status: projects.status, publishedAt: projects.publishedAt }).from(projects).where(eq(projects.id, id)).limit(1))[0]
        : undefined;
      if (id && !existing) throw new Error("NOT_FOUND");

      const base = {
        categoryId: v.categoryId,
        serviceId: v.serviceId,
        coverImage: v.coverImage || null,
        videoUrl: v.videoUrl ?? null,
        clientName: v.clientName ?? null,
        completedAt: v.completedAt || null,
        websiteUrl: v.websiteUrl ?? null,
        githubUrl: v.githubUrl ?? null,
        featured: v.featured,
        status: v.status,
        sortOrder: v.sortOrder,
        publishedAt: v.status === "published" ? (existing?.publishedAt ?? new Date()) : (existing?.publishedAt ?? null),
      };

      const projectId = id
        ? (await tx.update(projects).set(base).where(eq(projects.id, id)).returning({ id: projects.id }))[0].id
        : (await tx.insert(projects).values(base).returning({ id: projects.id }))[0].id;

      await tx.delete(projectTranslations).where(eq(projectTranslations.projectId, projectId));
      await tx.insert(projectTranslations).values(
        (["fr", "en"] as const).map((locale) => {
          const t = v.translations[locale];
          return {
            projectId,
            locale,
            slug: t.slug,
            title: t.title,
            excerpt: t.excerpt,
            description: t.description,
            coverAlt: t.coverAlt || null,
            seoTitle: t.seoTitle || null,
            seoDescription: t.seoDescription || null,
          };
        }),
      );

      await tx.delete(projectImages).where(eq(projectImages.projectId, projectId));
      if (v.gallery.length) {
        await tx.insert(projectImages).values(
          v.gallery.map((img, i) => ({
            projectId,
            mediaId: img.mediaId ?? null,
            url: img.url,
            altFr: img.altFr || null,
            altEn: img.altEn || null,
            sortOrder: i,
          })),
        );
      }

      await tx.delete(projectTechnologies).where(eq(projectTechnologies.projectId, projectId));
      const names = [...new Set(v.technologies.map((n) => n.trim()).filter(Boolean))];
      if (names.length) {
        const rows = names.map((name) => ({ name, slug: slugify(name) || name.toLowerCase() }));
        await tx.insert(technologies).values(rows).onConflictDoNothing({ target: technologies.slug });
        const techs = await tx
          .select({ id: technologies.id })
          .from(technologies)
          .where(inArray(technologies.slug, rows.map((r) => r.slug)));
        if (techs.length) {
          await tx.insert(projectTechnologies).values(techs.map((t) => ({ projectId, technologyId: t.id })));
        }
      }

      const action = !id ? "project.create" : existing?.status !== v.status && v.status === "published" ? "project.publish" : "project.update";
      return { projectId, action };
    });

    await logActivity({
      userId: user.id,
      action: savedId.action,
      resourceType: "project",
      resourceId: savedId.projectId,
      metadata: { title: v.translations.fr.title, status: v.status },
    });
    invalidate();
    return { ok: true, data: { id: savedId.projectId }, message: "Projet enregistré." };
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") return { ok: false, error: "Projet introuvable." };
    return failure(e);
  }
}

export async function setProjectStatus(id: string, status: "draft" | "published"): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const db = getDb();
    const [row] = await db.select({ publishedAt: projects.publishedAt }).from(projects).where(eq(projects.id, id)).limit(1);
    if (!row) return { ok: false, error: "Projet introuvable." };
    await db
      .update(projects)
      .set({ status, publishedAt: status === "published" ? (row.publishedAt ?? new Date()) : row.publishedAt })
      .where(eq(projects.id, id));
    await logActivity({ userId: user.id, action: status === "published" ? "project.publish" : "project.unpublish", resourceType: "project", resourceId: id });
    invalidate();
    return { ok: true, message: status === "published" ? "Projet publié." : "Projet repassé en brouillon." };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const [row] = await getDb().delete(projects).where(eq(projects.id, id)).returning({ id: projects.id });
    if (!row) return { ok: false, error: "Projet introuvable." };
    await logActivity({ userId: user.id, action: "project.delete", resourceType: "project", resourceId: id });
    invalidate();
    return { ok: true, message: "Projet supprimé." };
  } catch (e) {
    return failure(e);
  }
}
