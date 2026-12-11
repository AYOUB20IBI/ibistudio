import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, media, projectImages, projectTranslations, projects } from "@/db/schema";
import type { Locale } from "@/i18n/routing";
import { BRANDING_CATEGORY_KEYS } from "@/config/site";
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

const published = eq(projects.status, "published");
const order = [asc(projects.sortOrder), desc(projects.publishedAt), desc(projects.createdAt)];

export async function getFeaturedProjects(locale: Locale, limit = 5): Promise<ProjectCard[]> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  const rows = await loadCards({
    where: and(published, eq(projects.featured, true)),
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
        published,
        inArray(
          projects.categoryId,
          db.select({ id: categories.id }).from(categories).where(eq(categories.key, opts.categoryKey)),
        ),
      )
    : published;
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

export async function getBrandingProjects(locale: Locale, limit = 24): Promise<ProjectCard[]> {
  "use cache";
  cacheTag(TAGS.projects, TAGS.categories);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  const db = getDb();
  const rows = await loadCards({
    where: and(
      published,
      inArray(
        projects.categoryId,
        db
          .select({ id: categories.id })
          .from(categories)
          .where(inArray(categories.key, [...BRANDING_CATEGORY_KEYS])),
      ),
    ),
    orderBy: order,
    limit,
  });
  return rows.map((r) => toCard(r, locale)).filter((c): c is ProjectCard => c !== null);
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
      db.selectDistinct({ id: projects.categoryId }).from(projects).where(published),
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
    .where(and(eq(projectTranslations.slug, slug), published, inArray(projectTranslations.locale, [locale, otherLocale(locale)])))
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
  const svcTr = row.service && row.service.status === "published" ? pickTranslation(row.service.translations, locale) : undefined;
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
    db.select({ id: projects.id }).from(projects).where(published).orderBy(...order),
    categoryId
      ? loadCards({
          where: and(published, eq(projects.categoryId, categoryId), ne(projects.id, projectId)),
          orderBy: order,
          limit: 3,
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

export async function getPublishedProjectSlugs(): Promise<{ locale: Locale; slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  return getDb()
    .select({ locale: projectTranslations.locale, slug: projectTranslations.slug, updatedAt: projects.updatedAt })
    .from(projectTranslations)
    .innerJoin(projects, eq(projects.id, projectTranslations.projectId))
    .where(published);
}

export async function getProjectsForService(locale: Locale, serviceId: string, limit = 3): Promise<ProjectCard[]> {
  "use cache";
  cacheTag(TAGS.projects, TAGS.services);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  const rows = await loadCards({
    where: and(published, eq(projects.serviceId, serviceId)),
    orderBy: order,
    limit,
  });
  return rows.map((r) => toCard(r, locale)).filter((c): c is ProjectCard => c !== null);
}

export type HeroPost = { url: string; alt: string; slug: string; title: string };

/**
 * Square-ish artwork (social media posts) from published design projects,
 * used in the homepage hero. Ordered by project then gallery position.
 */
export async function getHeroPosts(locale: Locale, limit = 4): Promise<HeroPost[]> {
  "use cache";
  cacheTag(TAGS.projects);
  cacheLife("hours");
  if (!hasDatabase()) return [];
  const rows = await getDb()
    .select({
      url: projectImages.url,
      altFr: projectImages.altFr,
      altEn: projectImages.altEn,
      slug: projectTranslations.slug,
      title: projectTranslations.title,
      projectId: projects.id,
    })
    .from(projectImages)
    .innerJoin(projects, and(eq(projects.id, projectImages.projectId), published))
    .innerJoin(categories, and(eq(categories.id, projects.categoryId), eq(categories.key, "design-graphique")))
    .innerJoin(projectTranslations, and(eq(projectTranslations.projectId, projects.id), eq(projectTranslations.locale, locale)))
    .innerJoin(media, eq(media.id, projectImages.mediaId))
    .where(sql`${media.width}::float / nullif(${media.height}, 0) between 0.78 and 1.25`)
    .orderBy(asc(projects.sortOrder), asc(projectImages.sortOrder))
    .limit(40);

  // Spread picks across projects (round-robin) for variety.
  const byProject = new Map<string, typeof rows>();
  for (const r of rows) byProject.set(r.projectId, [...(byProject.get(r.projectId) ?? []), r]);
  const queues = [...byProject.values()];
  const picked: HeroPost[] = [];
  for (let i = 0; picked.length < limit && queues.some((q) => q.length); i++) {
    const r = queues[i % queues.length].shift();
    if (r) picked.push({ url: r.url, alt: (locale === "en" ? r.altEn : r.altFr) || r.title, slug: r.slug, title: r.title });
  }
  return picked;
}
