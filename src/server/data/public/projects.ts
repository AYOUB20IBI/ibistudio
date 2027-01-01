import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, count, desc, eq, inArray, isNull, ne, notInArray, or } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projectTranslations, projects } from "@/db/schema";
import type { Locale } from "@/i18n/routing";
import { HIDDEN_CATEGORY_KEYS, HIDDEN_SERVICE_KEYS } from "@/config/site";
import { hasDatabase, otherLocale, pickTranslation, TAGS } from "./shared";

export type ProjectCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: string | null;
  coverAlt: string;
  category: { key: string; name: string } | null;
  technologies: string[];
  clientName: string | null;
  completedAt: string | null;
  featured: boolean;
  websiteUrl: string | null;
  /** "web": screenshots shown in a browser frame. "print": artwork shown whole, never cropped. */
  presentation: "web" | "print";
};

export type ProjectDetail = ProjectCard & {
  description: string;
  seoTitle: string | null;
  seoDescription: string | null;
  videoUrl: string | null;
  githubUrl: string | null;
  updatedAt: Date;
  publishedAt: Date | null;
  slugs: Partial<Record<Locale, string>>;
  images: { url: string; alt: string; width: number | null; height: number | null }[];
  service: { slug: string; title: string } | null;
  categoryId: string | null;
};

const cardWith = {
  translations: true,
  category: { with: { translations: true } },
  technologies: { with: { technology: true } },
} as const;

type CardRow = Awaited<ReturnType<typeof loadCards>>[number];

async function loadCards(where: Parameters<ReturnType<typeof getDb>["query"]["projects"]["findMany"]>[0] = {}) {
  return getDb().query.projects.findMany({ ...where, with: cardWith });
}

const WEB_CATEGORIES = new Set(["site-web", "e-commerce", "logiciel-de-gestion"]);

function toCard(row: CardRow, locale: Locale): ProjectCard | null {
  const tr = pickTranslation(row.translations, locale);
  if (!tr) return null;
  const catTr = row.category ? pickTranslation(row.category.translations, locale) : undefined;
  return {
    id: row.id,
    slug: tr.slug,
    title: tr.title,
    excerpt: tr.excerpt,
    cover: row.coverImage,
    coverAlt: tr.coverAlt || tr.title,
    category: row.category && catTr ? { key: row.category.key, name: catTr.name } : null,
    technologies: row.technologies.map((t) => t.technology.name),
    clientName: row.clientName,
    completedAt: row.completedAt,
    featured: row.featured,
    websiteUrl: row.websiteUrl,
    presentation: row.websiteUrl || (row.category && WEB_CATEGORIES.has(row.category.key)) ? "web" : "print",
  };
}

/** Published and inside the public IT scope (see HIDDEN_CATEGORY_KEYS). */
const isPublic = () => {
  const db = getDb();
  return and(
    eq(projects.status, "published"),
    or(
      isNull(projects.categoryId),
      notInArray(
        projects.categoryId,
        db.select({ id: categories.id }).from(categories).where(inArray(categories.key, [...HIDDEN_CATEGORY_KEYS])),
      ),
    ),
  );
};
const order = [asc(projects.sortOrder), desc(projects.publishedAt), desc(projects.createdAt)];

export async function getFeaturedProjects(locale: Locale, limit = 5): Promise<ProjectCard[]> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  const rows = await loadCards({
    where: and(isPublic(), eq(projects.featured, true)),
    orderBy: order,
    limit,
  });
  return rows.map((r) => toCard(r, locale)).filter((c): c is ProjectCard => c !== null);
}

export async function listPublishedProjects(
  locale: Locale,
  opts: { categoryKey?: string; page: number; pageSize: number },
): Promise<{ items: ProjectCard[]; total: number }> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return { items: [], total: 0 };
  const db = getDb();
  const filter = opts.categoryKey
    ? and(
        isPublic(),
        inArray(
          projects.categoryId,
          db.select({ id: categories.id }).from(categories).where(eq(categories.key, opts.categoryKey)),
        ),
      )
    : isPublic();
  const [rows, [{ value: total }]] = await Promise.all([
    loadCards({
      where: filter,
      orderBy: order,
      limit: opts.pageSize,
      offset: (opts.page - 1) * opts.pageSize,
    }),
    db.select({ value: count() }).from(projects).where(filter),
  ]);
  return {
    items: rows.map((r) => toCard(r, locale)).filter((c): c is ProjectCard => c !== null),
    total,
  };
}

/** Categories that currently have at least one published project. */
export async function getProjectFilters(locale: Locale): Promise<{ key: string; name: string }[]> {
  "use cache";
  cacheTag(TAGS.projects, TAGS.categories);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  const db = getDb();
  const rows = await db.query.categories.findMany({
    where: inArray(
      categories.id,
      db.selectDistinct({ id: projects.categoryId }).from(projects).where(isPublic()),
    ),
    with: { translations: true },
    orderBy: [asc(categories.sortOrder)],
  });
  return rows.map((c) => ({ key: c.key, name: pickTranslation(c.translations, locale)?.name ?? c.key }));
}

export type SlugLookup =
  | { kind: "found"; project: ProjectDetail }
  | { kind: "redirect"; slug: string }
  | { kind: "missing" };

export async function getProjectBySlug(locale: Locale, slug: string): Promise<SlugLookup> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return { kind: "missing" };
  const db = getDb();
  const [match] = await db
    .select({ projectId: projectTranslations.projectId, locale: projectTranslations.locale })
    .from(projectTranslations)
    .innerJoin(projects, eq(projects.id, projectTranslations.projectId))
    .where(and(eq(projectTranslations.slug, slug), isPublic(), inArray(projectTranslations.locale, [locale, otherLocale(locale)])))
    .orderBy(desc(eq(projectTranslations.locale, locale)))
    .limit(1);
  if (!match) return { kind: "missing" };

  const row = await db.query.projects.findFirst({
    where: eq(projects.id, match.projectId),
    with: {
      ...cardWith,
      images: { orderBy: (img, { asc: a }) => [a(img.sortOrder)], with: { media: { columns: { width: true, height: true } } } },
      service: { with: { translations: true } },
    },
  });
  if (!row) return { kind: "missing" };
  const tr = pickTranslation(row.translations, locale);
  if (!tr) return { kind: "missing" };
  if (tr.slug !== slug) return { kind: "redirect", slug: tr.slug };

  const card = toCard(row, locale)!;
  const svcTr = row.service && row.service.status === "published" && !HIDDEN_SERVICE_KEYS.includes(row.service.key) ? pickTranslation(row.service.translations, locale) : undefined;
  return {
    kind: "found",
    project: {
      ...card,
      description: tr.description,
      seoTitle: tr.seoTitle,
      seoDescription: tr.seoDescription,
      videoUrl: row.videoUrl,
      githubUrl: row.githubUrl,
      updatedAt: row.updatedAt,
      publishedAt: row.publishedAt,
      slugs: Object.fromEntries(row.translations.map((t) => [t.locale, t.slug])),
      images: row.images.map((img) => ({
        url: img.url,
        alt: (locale === "en" ? img.altEn : img.altFr) || tr.title,
        width: img.media?.width ?? null,
        height: img.media?.height ?? null,
      })),
      service: svcTr ? { slug: svcTr.slug, title: svcTr.title } : null,
      categoryId: row.categoryId,
    },
  };
}

/** Ordered neighbours + related projects for a detail page. */
export async function getProjectNeighbours(
  locale: Locale,
  projectId: string,
  categoryId: string | null,
): Promise<{ prev: ProjectCard | null; next: ProjectCard | null; related: ProjectCard[] }> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return { prev: null, next: null, related: [] };
  const db = getDb();
  const [ordered, relatedRows] = await Promise.all([
    db.select({ id: projects.id }).from(projects).where(isPublic()).orderBy(...order),
    categoryId
      ? loadCards({
          where: and(isPublic(), eq(projects.categoryId, categoryId), ne(projects.id, projectId)),
          orderBy: order,
          limit: 4,
        })
      : Promise.resolve([]),
  ]);
  const idx = ordered.findIndex((p) => p.id === projectId);
  const prevId = idx > 0 ? ordered[idx - 1].id : null;
  const nextId = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1].id : null;
  const ids = [prevId, nextId].filter((v): v is string => Boolean(v));
  const neighbours = ids.length ? await loadCards({ where: inArray(projects.id, ids) }) : [];
  const find = (id: string | null) => {
    const r = id ? neighbours.find((n) => n.id === id) : undefined;
    return r ? toCard(r, locale) : null;
  };
  return {
    prev: find(prevId),
    next: find(nextId),
    related: relatedRows.map((r) => toCard(r, locale)).filter((c): c is ProjectCard => c !== null),
  };
}

export async function getPublishedProjectSlugs(): Promise<{ id: string; locale: Locale; slug: string; cover: string | null; updatedAt: Date }[]> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  return getDb()
    .select({ id: projects.id, cover: projects.coverImage, locale: projectTranslations.locale, slug: projectTranslations.slug, updatedAt: projects.updatedAt })
    .from(projectTranslations)
    .innerJoin(projects, eq(projects.id, projectTranslations.projectId))
    .where(isPublic());
}

/** Published projects outside the public IT scope: prerendered so their old addresses answer 404 from the first request. */
export async function getRetiredProjectSlugs(): Promise<{ locale: Locale; slug: string }[]> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  return getDb()
    .select({ locale: projectTranslations.locale, slug: projectTranslations.slug })
    .from(projectTranslations)
    .innerJoin(projects, eq(projects.id, projectTranslations.projectId))
    .innerJoin(categories, eq(categories.id, projects.categoryId))
    .where(and(eq(projects.status, "published"), inArray(categories.key, [...HIDDEN_CATEGORY_KEYS])));
}

export async function getProjectsForService(locale: Locale, serviceId: string, limit = 4): Promise<ProjectCard[]> {
  "use cache";
  cacheTag(TAGS.projects, TAGS.services);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  const rows = await loadCards({
    where: and(isPublic(), eq(projects.serviceId, serviceId)),
    orderBy: order,
    limit,
  });
  return rows.map((r) => toCard(r, locale)).filter((c): c is ProjectCard => c !== null);
}
