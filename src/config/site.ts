export const SITE_NAME = "IBISTUDIO";

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export const BRAND = {
  red: "#F50008",
  black: "#080808",
  white: "#FFFFFF",
  lightGray: "#F5F5F5",
  darkGray: "#292929",
  secondaryText: "#666666",
  border: "#E5E5E5",
} as const;

/**
 * Public positioning: IT and software only.
 *
 * Records listed here stay untouched in the database and fully manageable in
 * the back office; the public data layer (src/server/data/public) simply never
 * returns them, so they disappear from pages, filters, quote options and the
 * sitemap. Remove a key to publish that content again.
 */
export const HIDDEN_SERVICE_KEYS: readonly string[] = ["logos-identite", "design-graphique", "impression-numerique"];
export const HIDDEN_CATEGORY_KEYS: readonly string[] = ["logo", "identite-visuelle", "design-graphique", "impression-numerique"];

/**
 * Services replaced by a more specific one. Once the successor is published the
 * old service is hidden and its URL permanently redirects to the successor.
 */
export const SERVICE_SUCCESSORS: Readonly<Record<string, string>> = { "maintenance-seo": "maintenance-securite" };

export const PAGE_SIZE = { projects: 12, posts: 9, admin: 15 } as const;
