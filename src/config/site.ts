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

/** Categories shown in the Logos & Branding gallery. */
export const BRANDING_CATEGORY_KEYS = [
  "logo",
  "identite-visuelle",
  "design-graphique",
  "impression-numerique",
] as const;

export const PAGE_SIZE = { projects: 9, posts: 9, admin: 15 } as const;
