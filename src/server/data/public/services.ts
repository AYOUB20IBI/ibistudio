import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, inArray, notInArray } from "drizzle-orm";
import { getDb } from "@/db";
import { serviceTranslations, services } from "@/db/schema";
import type { Locale } from "@/i18n/routing";
import { HIDDEN_SERVICE_KEYS, SERVICE_SUCCESSORS } from "@/config/site";
import { hasDatabase, otherLocale, pickTranslation, TAGS } from "./shared";

export type ServiceItem = {
  id: string;
  key: string;
  icon: string;
  slug: string;
  title: string;
  shortDescription: string;
};

export type ServiceDetail = ServiceItem & {
  description: string;
  features: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  slugs: Partial<Record<Locale, string>>;
  updatedAt: Date;
};

const published = and(eq(services.status, "published"), notInArray(services.key, [...HIDDEN_SERVICE_KEYS]));

/** Keeps a replaced service only until its successor is published. */
function withoutReplaced<T extends { key: string }>(rows: T[]): T[] {
  const keys = new Set(rows.map((r) => r.key));
  return rows.filter((r) => !(SERVICE_SUCCESSORS[r.key] && keys.has(SERVICE_SUCCESSORS[r.key])));
}

export async function listServices(locale: Locale): Promise<ServiceItem[]> {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  if (!hasDatabase()) return [];
  const rows = await getDb().query.services.findMany({
    where: published,
    orderBy: [asc(services.sortOrder)],
    with: { translations: true },
  });
  return withoutReplaced(rows).flatMap((s) => {
    const tr = pickTranslation(s.translations, locale);
    return tr
      ? [{ id: s.id, key: s.key, icon: s.icon, slug: tr.slug, title: tr.title, shortDescription: tr.shortDescription }]
      : [];
  });
}

export type ServiceLookup =
  | { kind: "found"; service: ServiceDetail }
  | { kind: "redirect"; slug: string }
  | { kind: "missing" };

export async function getServiceBySlug(locale: Locale, slug: string): Promise<ServiceLookup> {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  if (!hasDatabase()) return { kind: "missing" };
  const db = getDb();
  const [match] = await db
    .select({ serviceId: serviceTranslations.serviceId })
    .from(serviceTranslations)
    .innerJoin(services, eq(services.id, serviceTranslations.serviceId))
    .where(
      and(
        eq(serviceTranslations.slug, slug),
        published,
        inArray(serviceTranslations.locale, [locale, otherLocale(locale)]),
      ),
    )
    .orderBy(desc(eq(serviceTranslations.locale, locale)))
    .limit(1);
  if (!match) return { kind: "missing" };
  const row = await db.query.services.findFirst({
    where: eq(services.id, match.serviceId),
    with: { translations: true },
  });
  const tr = row ? pickTranslation(row.translations, locale) : undefined;
  if (!row || !tr) return { kind: "missing" };
  const successorKey = SERVICE_SUCCESSORS[row.key];
  if (successorKey) {
    const successor = await db.query.services.findFirst({
      where: and(eq(services.key, successorKey), published),
      with: { translations: true },
    });
    const target = successor ? pickTranslation(successor.translations, locale) : undefined;
    if (target) return { kind: "redirect", slug: target.slug };
  }
  if (tr.slug !== slug) return { kind: "redirect", slug: tr.slug };
  return {
    kind: "found",
    service: {
      id: row.id,
      key: row.key,
      icon: row.icon,
      slug: tr.slug,
      title: tr.title,
      shortDescription: tr.shortDescription,
      description: tr.description,
      features: tr.features ?? [],
      seoTitle: tr.seoTitle,
      seoDescription: tr.seoDescription,
      slugs: Object.fromEntries(row.translations.map((t) => [t.locale, t.slug])),
      updatedAt: row.updatedAt,
    },
  };
}

export async function getPublishedServiceSlugs(): Promise<{ id: string; locale: Locale; slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  if (!hasDatabase()) return [];
  const rows = await getDb()
    .select({ id: services.id, key: services.key, locale: serviceTranslations.locale, slug: serviceTranslations.slug, updatedAt: services.updatedAt })
    .from(serviceTranslations)
    .innerJoin(services, eq(services.id, serviceTranslations.serviceId))
    .where(published);
  return withoutReplaced(rows).map(({ id, locale, slug, updatedAt }) => ({ id, locale, slug, updatedAt }));
}

/** Published addresses that left the public site: prerendered so they answer 404 (or redirect) from the first request. */
export async function getRetiredServiceSlugs(): Promise<{ locale: Locale; slug: string }[]> {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  if (!hasDatabase()) return [];
  return getDb()
    .select({ locale: serviceTranslations.locale, slug: serviceTranslations.slug })
    .from(serviceTranslations)
    .innerJoin(services, eq(services.id, serviceTranslations.serviceId))
    .where(and(eq(services.status, "published"), inArray(services.key, [...HIDDEN_SERVICE_KEYS, ...Object.keys(SERVICE_SUCCESSORS)])));
}
