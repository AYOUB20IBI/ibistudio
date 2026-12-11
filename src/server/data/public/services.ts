import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { serviceTranslations, services } from "@/db/schema";
import type { Locale } from "@/i18n/routing";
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

const published = eq(services.status, "published");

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
  return rows.flatMap((s) => {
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

export async function getPublishedServiceSlugs(): Promise<{ locale: Locale; slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  if (!hasDatabase()) return [];
  return getDb()
    .select({ locale: serviceTranslations.locale, slug: serviceTranslations.slug, updatedAt: services.updatedAt })
    .from(serviceTranslations)
    .innerJoin(services, eq(services.id, serviceTranslations.serviceId))
    .where(published);
}
