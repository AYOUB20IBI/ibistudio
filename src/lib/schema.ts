import { socialLinks } from "@/components/layout/social-icons";
import type { Locale } from "@/i18n/routing";
import { lines, parseCustomJsonLd, type SiteSettings } from "@/lib/validation/settings";
import type { PublicPlan } from "./pricing";
import { absoluteUrl, localizedUrl, type Href } from "./seo";
import { whatsappLink } from "./utils";

/** Structured data (schema.org) built from the back-office settings. Empty fields are never output. */

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export const organizationId = () => `${absoluteUrl("/")}#organization`;
export const websiteId = () => `${absoluteUrl("/")}#website`;

/** Short reference to the studio, resolved by search engines through its @id. */
export function organizationRef(settings: SiteSettings) {
  return { "@type": settings.business.type, "@id": organizationId(), name: settings.studioName, url: absoluteUrl("/") };
}

/** Every official profile of the studio: social networks, Google listing, directories. */
export function officialProfiles(settings: SiteSettings): string[] {
  return [...new Set([...socialLinks(settings).map((s) => s.href), settings.business.googleProfileUrl, ...lines(settings.business.profiles)])].filter(Boolean);
}

export const areasServed = (settings: SiteSettings, locale: Locale) =>
  settings.business.areaServed[locale].split(",").map((a) => a.trim()).filter(Boolean);

type Listed = { title: string; description: string; href: Href };

export function organizationNode(settings: SiteSettings, locale: Locale, services: Listed[] = []) {
  const b = settings.business;
  const profiles = officialProfiles(settings);
  const areas = areasServed(settings, locale);
  const local = b.type !== "Organization";
  const openDays = b.hours.flatMap((h, i) => (h.open ? [{ day: DAYS[i], ...h }] : []));
  const whatsapp = whatsappLink(settings.whatsapp);
  return {
    "@type": b.type,
    "@id": organizationId(),
    name: settings.studioName,
    ...(b.legalName ? { legalName: b.legalName } : {}),
    description: settings.description[locale],
    slogan: settings.slogan[locale],
    url: absoluteUrl("/"),
    logo: settings.logoLight || absoluteUrl("/brand/ib-mark.svg"),
    image: settings.seo.ogImage || absoluteUrl("/brand/og.png"),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(b.foundingYear ? { foundingDate: b.foundingYear } : {}),
    address: {
      "@type": "PostalAddress",
      ...(b.street ? { streetAddress: b.street } : {}),
      ...(b.postalCode ? { postalCode: b.postalCode } : {}),
      ...(b.city ? { addressLocality: b.city } : {}),
      ...(b.region ? { addressRegion: b.region } : {}),
      addressCountry: b.country,
    },
    ...(areas.length ? { areaServed: areas } : {}),
    ...(local && b.latitude && b.longitude ? { geo: { "@type": "GeoCoordinates", latitude: Number(b.latitude), longitude: Number(b.longitude) } } : {}),
    ...(local && b.googleProfileUrl ? { hasMap: b.googleProfileUrl } : {}),
    ...(local && b.priceRange ? { priceRange: b.priceRange } : {}),
    ...(local && openDays.length
      ? { openingHoursSpecification: openDays.map((d) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: d.day, opens: d.from, closes: d.to })) }
      : {}),
    ...(settings.email || settings.phone
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer service",
            ...(settings.email ? { email: settings.email } : {}),
            ...(settings.phone ? { telephone: settings.phone } : {}),
            ...(whatsapp ? { url: whatsapp } : {}),
            availableLanguage: ["fr", "en"],
          },
        }
      : {}),
    knowsLanguage: ["fr", "en"],
    ...(profiles.length ? { sameAs: profiles } : {}),
    ...(services.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Services",
            itemListElement: services.map((s) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: s.title, description: s.description, url: localizedUrl(locale, s.href) },
            })),
          },
        }
      : {}),
  };
}

export function websiteNode(settings: SiteSettings) {
  return {
    "@type": "WebSite",
    "@id": websiteId(),
    url: absoluteUrl("/"),
    name: settings.studioName,
    inLanguage: ["fr", "en"],
    publisher: { "@id": organizationId() },
  };
}

/** Listing page (services, projects) with its items in display order. */
export function collectionNode(locale: Locale, page: Listed, items: { title: string; href: Href }[]) {
  return {
    "@type": "CollectionPage",
    name: page.title,
    description: page.description,
    url: localizedUrl(locale, page.href),
    inLanguage: locale,
    isPartOf: { "@id": websiteId() },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.title, url: localizedUrl(locale, it.href) })),
    },
  };
}

/** One starting price. `minPrice` says it is a floor, not the final amount. */
export function planOffer(plan: PublicPlan, locale: Locale) {
  return {
    "@type": "Offer",
    name: plan.name,
    url: localizedUrl(locale, "/tarifs"),
    priceSpecification: {
      "@type": plan.monthly ? "UnitPriceSpecification" : "PriceSpecification",
      minPrice: plan.amount,
      priceCurrency: plan.currency,
      ...(plan.monthly ? { unitCode: "MON" } : {}),
    },
  };
}

export function offerCatalogNode(settings: SiteSettings, locale: Locale, name: string, plans: PublicPlan[]) {
  return {
    "@type": "OfferCatalog",
    name,
    url: localizedUrl(locale, "/tarifs"),
    itemListElement: plans.map((p) => {
      const service = { "@type": "Service", name: p.name, description: p.summary, provider: organizationRef(settings) };
      return p.amount ? { ...planOffer(p, locale), itemOffered: service } : { "@type": "Offer", name: p.name, itemOffered: service };
    }),
  };
}

/** Contact and studio pages: they describe the organization itself. */
export function aboutNode(type: "ContactPage" | "AboutPage", settings: SiteSettings, locale: Locale, page: Listed) {
  return {
    "@type": type,
    name: page.title,
    description: page.description,
    url: localizedUrl(locale, page.href),
    inLanguage: locale,
    isPartOf: { "@id": websiteId() },
    mainEntity: organizationNode(settings, locale),
  };
}

export const customNodes = (settings: SiteSettings) => parseCustomJsonLd(settings.seo.customJsonLd);

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
