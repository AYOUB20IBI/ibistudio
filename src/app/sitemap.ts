import type { MetadataRoute } from "next";
import { locales, type AppPathname, type Locale } from "@/i18n/routing";
import { localizedUrl, type Href } from "@/lib/seo";
import { getPublishedProjectSlugs } from "@/server/data/public/projects";
import { getPublishedServiceSlugs } from "@/server/data/public/services";
import { getSiteSettings } from "@/server/data/public/settings";
import { getPublishedPostSlugs, listPosts } from "@/server/data/public/content";

type StaticPath = Exclude<AppPathname, `${string}[slug]`>;
type Dynamic = "/projets/[slug]" | "/services/[slug]" | "/blog/[slug]";
type SlugRow = { id: string; locale: Locale; slug: string; cover?: string | null; updatedAt: Date };

const STATIC: { path: StaticPath; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/projets", priority: 0.8 },
  { path: "/developpeur-web-france", priority: 0.8 },
  { path: "/studio", priority: 0.6 },
  { path: "/devis", priority: 0.7 },
  { path: "/contact", priority: 0.6 },
  { path: "/confidentialite", priority: 0.2 },
  { path: "/mentions-legales", priority: 0.2 },
];

/** One entry per localized URL, each listing every language version (hreflang). */
function entries(hrefs: Partial<Record<Locale, Href>>, extra: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">) {
  const urls = Object.fromEntries(locales.flatMap((l) => (hrefs[l] ? [[l, localizedUrl(l, hrefs[l])]] : [])));
  const languages = urls.fr ? { ...urls, "x-default": urls.fr } : urls;
  return Object.values(urls).map((url) => ({ url, ...extra, alternates: { languages } }));
}

function dynamicEntries(pathname: Dynamic, rows: SlugRow[], priority: number) {
  const byId = new Map<string, SlugRow[]>();
  for (const r of rows) byId.set(r.id, [...(byId.get(r.id) ?? []), r]);
  return [...byId.values()].flatMap((group) =>
    entries(Object.fromEntries(group.map((r) => [r.locale, { pathname, params: { slug: r.slug } }])), {
      lastModified: group[0].updatedAt,
      changeFrequency: "monthly",
      priority,
      // Sitemap XML is not escaped by Next, so an address with "&" is left out.
      ...(group[0].cover && !/[&<>]/.test(group[0].cover) ? { images: [group[0].cover] } : {}),
    }),
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, services, posts, firstPosts, settings] = await Promise.all([
    getPublishedProjectSlugs(),
    getPublishedServiceSlugs(),
    getPublishedPostSlugs(),
    listPosts("fr", { page: 1, pageSize: 1 }),
    getSiteSettings(),
  ]);
  // The blog index is listed once it has something to read.
  const pages = [
    ...STATIC,
    ...(settings.pricing.enabled ? [{ path: "/tarifs" as const, priority: 0.8 }] : []),
    ...(firstPosts.total > 0 ? [{ path: "/blog" as const, priority: 0.6 }] : []),
  ];

  return [
    ...pages.flatMap(({ path, priority }) =>
      entries({ fr: path, en: path }, { changeFrequency: path === "/" ? "weekly" : "monthly", priority }),
    ),
    ...dynamicEntries("/services/[slug]", services, 0.9),
    ...dynamicEntries("/projets/[slug]", projects, 0.6),
    ...dynamicEntries("/blog/[slug]", posts, 0.6),
  ];
}
