"use server";

import { updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, transaction } from "@/db";
import { categories, categoryTranslations, serviceTranslations, services } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { TAGS } from "@/server/data/public/shared";
import { categorySchema, serviceSchema } from "@/lib/validation/admin";
import { failure, zodFieldErrors, type ActionResult } from "./result";

/* ───────────── Categories ───────────── */

export async function saveCategory(id: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAdmin();
    const parsed = categorySchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const v = parsed.data;
    const categoryId = await transaction(async (tx) => {
      const cid = id
        ? (await tx.update(categories).set({ key: v.key, sortOrder: v.sortOrder }).where(eq(categories.id, id)).returning({ id: categories.id }))[0]?.id
        : (await tx.insert(categories).values({ key: v.key, sortOrder: v.sortOrder }).returning({ id: categories.id }))[0].id;
      if (!cid) throw new Error("NOT_FOUND");
      await tx.delete(categoryTranslations).where(eq(categoryTranslations.categoryId, cid));
      await tx.insert(categoryTranslations).values(
        (["fr", "en"] as const).map((locale) => ({ categoryId: cid, locale, name: v.translations[locale].name, slug: v.translations[locale].slug })),
      );
      return cid;
    });
    await logActivity({ userId: user.id, action: id ? "category.update" : "category.create", resourceType: "category", resourceId: categoryId, metadata: { key: v.key } });
    updateTag(TAGS.categories);
    updateTag(TAGS.projects);
    return { ok: true, data: { id: categoryId }, message: "Catégorie enregistrée." };
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") return { ok: false, error: "Catégorie introuvable." };
    return failure(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    // Projects keep existing: their category is set to NULL by the foreign key.
    await getDb().delete(categories).where(eq(categories.id, id));
    await logActivity({ userId: user.id, action: "category.delete", resourceType: "category", resourceId: id });
    updateTag(TAGS.categories);
    updateTag(TAGS.projects);
    return { ok: true, message: "Catégorie supprimée." };
  } catch (e) {
    return failure(e);
  }
}

/* ───────────── Services ───────────── */

export async function saveService(id: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAdmin();
    const parsed = serviceSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const v = parsed.data;
    const serviceId = await transaction(async (tx) => {
      const base = { key: v.key, icon: v.icon, status: v.status, sortOrder: v.sortOrder };
      const sid = id
        ? (await tx.update(services).set(base).where(eq(services.id, id)).returning({ id: services.id }))[0]?.id
        : (await tx.insert(services).values(base).returning({ id: services.id }))[0].id;
      if (!sid) throw new Error("NOT_FOUND");
      await tx.delete(serviceTranslations).where(eq(serviceTranslations.serviceId, sid));
      await tx.insert(serviceTranslations).values(
        (["fr", "en"] as const).map((locale) => {
          const t = v.translations[locale];
          return {
            serviceId: sid,
            locale,
            slug: t.slug,
            title: t.title,
            shortDescription: t.shortDescription,
            description: t.description,
            features: t.features.split("\n").map((f) => f.trim()).filter(Boolean).slice(0, 30),
            seoTitle: t.seoTitle || null,
            seoDescription: t.seoDescription || null,
          };
        }),
      );
      return sid;
    });
    await logActivity({ userId: user.id, action: id ? "service.update" : "service.create", resourceType: "service", resourceId: serviceId, metadata: { key: v.key, status: v.status } });
    updateTag(TAGS.services);
    updateTag(TAGS.projects);
    return { ok: true, data: { id: serviceId }, message: "Service enregistré." };
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") return { ok: false, error: "Service introuvable." };
    return failure(e);
  }
}

export async function deleteService(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    await getDb().delete(services).where(eq(services.id, id));
    await logActivity({ userId: user.id, action: "service.delete", resourceType: "service", resourceId: id });
    updateTag(TAGS.services);
    updateTag(TAGS.projects);
    return { ok: true, message: "Service supprimé." };
  } catch (e) {
    return failure(e);
  }
}
