import type { Locale } from "@/i18n/routing";

/** Picks the translation for `locale`, falling back to the other language. */
export function pickTranslation<T extends { locale: string }>(rows: T[], locale: Locale): T | undefined {
  return rows.find((r) => r.locale === locale) ?? rows[0];
}

export function otherLocale(locale: Locale): Locale {
  return locale === "fr" ? "en" : "fr";
}

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export const TAGS = {
  settings: "settings",
  projects: "projects",
  categories: "categories",
  services: "services",
  technologies: "technologies",
  testimonials: "testimonials",
  faqs: "faqs",
  posts: "posts",
} as const;
