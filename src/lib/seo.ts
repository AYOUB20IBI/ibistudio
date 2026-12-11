import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { siteUrl, SITE_NAME } from "@/config/site";
import type { SiteSettings } from "@/lib/validation/settings";

export type Href = Parameters<typeof getPathname>[0]["href"];

export function absoluteUrl(path: string) {
  return `${siteUrl()}${path === "/" ? "" : path}` || siteUrl();
}

export function localizedUrl(locale: Locale, href: Href) {
  return absoluteUrl(getPathname({ locale, href }));
}

/**
 * Canonical + hreflang for a page. For localized slugs pass `hrefs` per locale
 * (only locales that actually have the content are listed).
 */
export function buildMetadata(opts: {
  locale: Locale;
  href: Href;
  hrefs?: Partial<Record<Locale, Href>>;
  title: string;
  description: string;
  image?: string | null;
  settings: SiteSettings;
  type?: "website" | "article";
  noindex?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const { locale, settings } = opts;
  const hrefs = opts.hrefs ?? Object.fromEntries(locales.map((l) => [l, opts.href]));
  const languages: Record<string, string> = {};
  for (const l of locales) {
    const h = hrefs[l];
    if (h) languages[l] = localizedUrl(l, h);
  }
  if (hrefs.fr) languages["x-default"] = localizedUrl("fr", hrefs.fr);
  const canonical = localizedUrl(locale, opts.href);
  const image = opts.image || settings.seo.ogImage || undefined;
  const title = opts.absoluteTitle ? { absolute: opts.title } : opts.title;

  return {
    title,
    description: opts.description,
    alternates: { canonical, languages },
    openGraph: {
      type: opts.type ?? "website",
      url: canonical,
      siteName: settings.studioName || SITE_NAME,
      title: opts.title,
      description: opts.description,
      locale: locale === "fr" ? "fr_FR" : "en_US",
      alternateLocale: locale === "fr" ? ["en_US"] : ["fr_FR"],
      images: image ? [{ url: image, width: 1200, height: 630, alt: opts.title }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: opts.title,
      description: opts.description,
      images: image ? [image] : undefined,
    },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
  };
}

export function truncate(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").replace(/[#*>`_[\]]/g, "").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}
