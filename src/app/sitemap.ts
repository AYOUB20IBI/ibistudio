import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { locales, type AppPathname, type Locale } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/seo";
import { getPublishedProjectSlugs } from "@/server/data/public/projects";
import { getPublishedServiceSlugs } from "@/server/data/public/services";
import { getPublishedPostSlugs } from "@/server/data/public/content";

const STATIC: AppPathname[] = [
  "/",
  "/services",
  "/projets",
  "/branding",
  "/studio",
  "/blog",
  "/devis",
  "/contact",
  "/confidentialite",
  "/mentions-legales",
];

type Dynamic = "/projets/[slug]" | "/services/[slug]" | "/blog/[slug]";

function grouped(rows: { locale: Locale; slug: string; updatedAt: Date }[]) {
  // Each localized slug is its own URL; alternates are resolved per row.
  return rows;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, services, posts] = await Promise.all([
    getPublishedProjectSlugs(),
    getPublishedServiceSlugs(),
    getPublishedPostSlugs(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = STATIC.map((pathname) => ({
    url: absoluteUrl(getPathname({ locale: "fr", href: pathname as "/" })),
    changeFrequency: pathname === "/" ? "weekly" : "monthly",
    priority: pathname === "/" ? 1 : 0.7,
    alternates: {
      languages: Object.fromEntries(
        locales.map((l) => [l, absoluteUrl(getPathname({ locale: l, href: pathname as "/" }))]),
      ),
    },
  }));

  const dyn = (pathname: Dynamic, rows: { locale: Locale; slug: string; updatedAt: Date }[]) =>
    grouped(rows).map((r) => ({
      url: absoluteUrl(getPathname({ locale: r.locale, href: { pathname, params: { slug: r.slug } } })),
      lastModified: r.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  return [
    ...staticEntries,
    ...dyn("/services/[slug]", services),
    ...dyn("/projets/[slug]", projects),
    ...dyn("/blog/[slug]", posts),
  ];
}
