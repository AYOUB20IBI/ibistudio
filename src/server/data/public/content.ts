import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { faqs, postTranslations, posts, testimonials } from "@/db/schema";
import type { Locale } from "@/i18n/routing";
import { hasDatabase, otherLocale, pickTranslation, TAGS } from "./shared";

/* ───────────── FAQ ───────────── */

export type FaqItem = { id: string; question: string; answer: string };

export async function listFaqs(locale: Locale): Promise<FaqItem[]> {
  "use cache";
  cacheTag(TAGS.faqs);
  cacheLife("days");
  if (!hasDatabase()) return [];
  const rows = await getDb().query.faqs.findMany({
    where: eq(faqs.status, "published"),
    orderBy: [asc(faqs.sortOrder)],
    with: { translations: true },
  });
  return rows.flatMap((f) => {
    const tr = pickTranslation(f.translations, locale);
    return tr ? [{ id: f.id, question: tr.question, answer: tr.answer }] : [];
  });
}

/* ───────────── Testimonials ───────────── */

export type TestimonialItem = {
  id: string;
  authorName: string;
  authorRole: string | null;
  company: string | null;
  avatarUrl: string | null;
  content: string;
};

export async function listTestimonials(locale: Locale): Promise<TestimonialItem[]> {
  "use cache";
  cacheTag(TAGS.testimonials);
  cacheLife("days");
  if (!hasDatabase()) return [];
  const rows = await getDb().query.testimonials.findMany({
    where: eq(testimonials.status, "published"),
    orderBy: [asc(testimonials.sortOrder)],
    with: { translations: true },
  });
  return rows.flatMap((t) => {
    const tr = pickTranslation(t.translations, locale);
    return tr
      ? [
          {
            id: t.id,
            authorName: t.authorName,
            authorRole: tr.authorRole,
            company: t.company,
            avatarUrl: t.avatarUrl,
            content: tr.content,
          },
        ]
      : [];
  });
}

/* ───────────── Blog ───────────── */

export type PostCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: string | null;
  coverAlt: string;
  publishedAt: Date | null;
};

export type PostDetail = PostCard & {
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: Date;
  slugs: Partial<Record<Locale, string>>;
};

const postPublished = eq(posts.status, "published");

function toPostCard(
  row: { id: string; coverImage: string | null; publishedAt: Date | null; translations: Array<typeof postTranslations.$inferSelect> },
  locale: Locale,
): PostCard | null {
  const tr = pickTranslation(row.translations, locale);
  if (!tr) return null;
  return {
    id: row.id,
    slug: tr.slug,
    title: tr.title,
    excerpt: tr.excerpt,
    cover: row.coverImage,
    coverAlt: tr.coverAlt || tr.title,
    publishedAt: row.publishedAt,
  };
}

export async function listPosts(
  locale: Locale,
  opts: { page: number; pageSize: number },
): Promise<{ items: PostCard[]; total: number }> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  if (!hasDatabase()) return { items: [], total: 0 };
  const db = getDb();
  const [rows, [{ value: total }]] = await Promise.all([
    db.query.posts.findMany({
      where: postPublished,
      orderBy: [desc(posts.publishedAt)],
      limit: opts.pageSize,
      offset: (opts.page - 1) * opts.pageSize,
      with: { translations: true },
    }),
    db.select({ value: count() }).from(posts).where(postPublished),
  ]);
  return { items: rows.map((r) => toPostCard(r, locale)).filter((p): p is PostCard => p !== null), total };
}

export type PostLookup = { kind: "found"; post: PostDetail } | { kind: "redirect"; slug: string } | { kind: "missing" };

export async function getPostBySlug(locale: Locale, slug: string): Promise<PostLookup> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  if (!hasDatabase()) return { kind: "missing" };
  const db = getDb();
  const [match] = await db
    .select({ postId: postTranslations.postId })
    .from(postTranslations)
    .innerJoin(posts, eq(posts.id, postTranslations.postId))
    .where(and(eq(postTranslations.slug, slug), postPublished, inArray(postTranslations.locale, [locale, otherLocale(locale)])))
    .orderBy(desc(eq(postTranslations.locale, locale)))
    .limit(1);
  if (!match) return { kind: "missing" };
  const row = await db.query.posts.findFirst({ where: eq(posts.id, match.postId), with: { translations: true } });
  const tr = row ? pickTranslation(row.translations, locale) : undefined;
  if (!row || !tr) return { kind: "missing" };
  if (tr.slug !== slug) return { kind: "redirect", slug: tr.slug };
  return {
    kind: "found",
    post: {
      ...toPostCard(row, locale)!,
      content: tr.content,
      seoTitle: tr.seoTitle,
      seoDescription: tr.seoDescription,
      updatedAt: row.updatedAt,
      slugs: Object.fromEntries(row.translations.map((t) => [t.locale, t.slug])),
    },
  };
}

export async function getPublishedPostSlugs(): Promise<{ id: string; locale: Locale; slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  return getDb()
    .select({ id: posts.id, locale: postTranslations.locale, slug: postTranslations.slug, updatedAt: posts.updatedAt })
    .from(postTranslations)
    .innerJoin(posts, eq(posts.id, postTranslations.postId))
    .where(postPublished);
}
