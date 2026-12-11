"use server";

import { updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, transaction } from "@/db";
import { faqTranslations, faqs, postTranslations, posts, testimonialTranslations, testimonials } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { TAGS } from "@/server/data/public/shared";
import { faqSchema, postSchema, testimonialSchema } from "@/lib/validation/admin";
import { failure, zodFieldErrors, type ActionResult } from "./result";

const NOT_FOUND = "NOT_FOUND";
const notFound = (e: unknown) => e instanceof Error && e.message === NOT_FOUND;

/* ───────────── Testimonials ───────────── */

export async function saveTestimonial(id: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAdmin();
    const parsed = testimonialSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const v = parsed.data;
    const tid = await transaction(async (tx) => {
      const base = {
        authorName: v.authorName,
        company: v.company || null,
        avatarUrl: v.avatarUrl || null,
        projectId: v.projectId,
        status: v.status,
        sortOrder: v.sortOrder,
      };
      const rid = id
        ? (await tx.update(testimonials).set(base).where(eq(testimonials.id, id)).returning({ id: testimonials.id }))[0]?.id
        : (await tx.insert(testimonials).values(base).returning({ id: testimonials.id }))[0].id;
      if (!rid) throw new Error(NOT_FOUND);
      await tx.delete(testimonialTranslations).where(eq(testimonialTranslations.testimonialId, rid));
      await tx.insert(testimonialTranslations).values(
        (["fr", "en"] as const).map((locale) => ({
          testimonialId: rid,
          locale,
          authorRole: v.translations[locale].authorRole || null,
          content: v.translations[locale].content,
        })),
      );
      return rid;
    });
    await logActivity({ userId: user.id, action: id ? "testimonial.update" : "testimonial.create", resourceType: "testimonial", resourceId: tid, metadata: { status: v.status } });
    updateTag(TAGS.testimonials);
    return { ok: true, data: { id: tid }, message: "Témoignage enregistré." };
  } catch (e) {
    if (notFound(e)) return { ok: false, error: "Témoignage introuvable." };
    return failure(e);
  }
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    await getDb().delete(testimonials).where(eq(testimonials.id, id));
    await logActivity({ userId: user.id, action: "testimonial.delete", resourceType: "testimonial", resourceId: id });
    updateTag(TAGS.testimonials);
    return { ok: true, message: "Témoignage supprimé." };
  } catch (e) {
    return failure(e);
  }
}

/* ───────────── FAQ ───────────── */

export async function saveFaq(id: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAdmin();
    const parsed = faqSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const v = parsed.data;
    const fid = await transaction(async (tx) => {
      const base = { status: v.status, sortOrder: v.sortOrder };
      const rid = id
        ? (await tx.update(faqs).set(base).where(eq(faqs.id, id)).returning({ id: faqs.id }))[0]?.id
        : (await tx.insert(faqs).values(base).returning({ id: faqs.id }))[0].id;
      if (!rid) throw new Error(NOT_FOUND);
      await tx.delete(faqTranslations).where(eq(faqTranslations.faqId, rid));
      await tx.insert(faqTranslations).values(
        (["fr", "en"] as const).map((locale) => ({ faqId: rid, locale, question: v.translations[locale].question, answer: v.translations[locale].answer })),
      );
      return rid;
    });
    await logActivity({ userId: user.id, action: id ? "faq.update" : "faq.create", resourceType: "faq", resourceId: fid });
    updateTag(TAGS.faqs);
    return { ok: true, data: { id: fid }, message: "Question enregistrée." };
  } catch (e) {
    if (notFound(e)) return { ok: false, error: "Question introuvable." };
    return failure(e);
  }
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    await getDb().delete(faqs).where(eq(faqs.id, id));
    await logActivity({ userId: user.id, action: "faq.delete", resourceType: "faq", resourceId: id });
    updateTag(TAGS.faqs);
    return { ok: true, message: "Question supprimée." };
  } catch (e) {
    return failure(e);
  }
}

/* ───────────── Blog ───────────── */

export async function savePost(id: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAdmin();
    const parsed = postSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const v = parsed.data;
    const res = await transaction(async (tx) => {
      const existing = id
        ? (await tx.select({ status: posts.status, publishedAt: posts.publishedAt }).from(posts).where(eq(posts.id, id)).limit(1))[0]
        : undefined;
      if (id && !existing) throw new Error(NOT_FOUND);
      const chosen = v.publishedAt ? new Date(`${v.publishedAt}T09:00:00Z`) : null;
      const base = {
        coverImage: v.coverImage || null,
        status: v.status,
        authorId: user.id,
        publishedAt: v.status === "published" ? (chosen ?? existing?.publishedAt ?? new Date()) : (chosen ?? existing?.publishedAt ?? null),
      };
      const pid = id
        ? (await tx.update(posts).set(base).where(eq(posts.id, id)).returning({ id: posts.id }))[0].id
        : (await tx.insert(posts).values(base).returning({ id: posts.id }))[0].id;
      await tx.delete(postTranslations).where(eq(postTranslations.postId, pid));
      await tx.insert(postTranslations).values(
        (["fr", "en"] as const).map((locale) => {
          const t = v.translations[locale];
          return {
            postId: pid,
            locale,
            slug: t.slug,
            title: t.title,
            excerpt: t.excerpt,
            content: t.content,
            coverAlt: t.coverAlt || null,
            seoTitle: t.seoTitle || null,
            seoDescription: t.seoDescription || null,
          };
        }),
      );
      const action = !id ? "post.create" : existing?.status !== v.status && v.status === "published" ? "post.publish" : "post.update";
      return { pid, action };
    });
    await logActivity({ userId: user.id, action: res.action, resourceType: "post", resourceId: res.pid, metadata: { title: v.translations.fr.title, status: v.status } });
    updateTag(TAGS.posts);
    return { ok: true, data: { id: res.pid }, message: "Article enregistré." };
  } catch (e) {
    if (notFound(e)) return { ok: false, error: "Article introuvable." };
    return failure(e);
  }
}

export async function deletePost(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    await getDb().delete(posts).where(eq(posts.id, id));
    await logActivity({ userId: user.id, action: "post.delete", resourceType: "post", resourceId: id });
    updateTag(TAGS.posts);
    return { ok: true, message: "Article supprimé." };
  } catch (e) {
    return failure(e);
  }
}
