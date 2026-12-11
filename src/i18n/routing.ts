import { defineRouting } from "next-intl/routing";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  // French stays the default: never override it from the browser language.
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/services": "/services",
    "/services/[slug]": "/services/[slug]",
    "/projets": { fr: "/realisations", en: "/projects" },
    "/projets/[slug]": { fr: "/realisations/[slug]", en: "/projects/[slug]" },
    "/branding": { fr: "/logos-branding", en: "/branding" },
    "/studio": "/studio",
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
    "/devis": { fr: "/devis", en: "/quote" },
    "/contact": "/contact",
    "/confidentialite": {
      fr: "/politique-de-confidentialite",
      en: "/privacy-policy",
    },
    "/mentions-legales": { fr: "/mentions-legales", en: "/legal-notice" },
  },
});

export type AppPathname = keyof typeof routing.pathnames;

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
