import { z } from "zod";

const loc = z.object({ fr: z.string().trim().max(500), en: z.string().trim().max(500) });
const optUrlOrEmpty = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), { error: "url" });
const optEmailOrEmpty = z.string().trim().max(254).refine((v) => v === "" || z.email().safeParse(v).success, {
  error: "email",
});

export const HOME_SECTIONS = [
  "technologies",
  "projects",
  "services",
  "branding",
  "why",
  "process",
  "testimonials",
  "faq",
  "contact",
] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

export const siteSettingsSchema = z.object({
  studioName: z.string().trim().min(1).max(80),
  logoLight: optUrlOrEmpty,
  logoDark: optUrlOrEmpty,
  favicon: optUrlOrEmpty,
  slogan: loc,
  description: loc,
  email: optEmailOrEmpty,
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(40),
  address: loc,
  social: z.object({
    instagram: optUrlOrEmpty,
    facebook: optUrlOrEmpty,
    linkedin: optUrlOrEmpty,
    github: optUrlOrEmpty,
    behance: optUrlOrEmpty,
  }),
  seo: z.object({
    title: loc,
    description: loc,
    ogImage: optUrlOrEmpty,
  }),
  homeSections: z.record(z.enum(HOME_SECTIONS), z.boolean()),
  availability: z.object({
    enabled: z.boolean(),
    label: loc,
  }),
  analytics: z.object({
    plausibleDomain: z.string().trim().max(120).regex(/^[a-z0-9.-]*$/i, { error: "invalid" }),
  }),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const DEFAULT_SETTINGS: SiteSettings = {
  studioName: "IBISTUDIO",
  logoLight: "",
  logoDark: "",
  favicon: "",
  slogan: { fr: "Créativité. Technologie. Impact.", en: "Creativity. Technology. Impact." },
  description: {
    fr: "Studio digital indépendant : sites web, applications, logiciels de gestion et identités visuelles pour les entreprises au Maroc et à l’international.",
    en: "Independent digital studio: websites, applications, management software and visual identities for businesses in Morocco and worldwide.",
  },
  email: "",
  phone: "",
  whatsapp: "",
  address: { fr: "", en: "" },
  social: { instagram: "", facebook: "", linkedin: "", github: "", behance: "" },
  seo: {
    title: {
      fr: "IBISTUDIO — Studio digital indépendant",
      en: "IBISTUDIO — Independent digital studio",
    },
    description: {
      fr: "Création de sites web, e-commerce, applications mobiles, logiciels de gestion, logos et identités visuelles. Créativité. Technologie. Impact.",
      en: "Websites, e-commerce, mobile apps, management software, logos and visual identities. Creativity. Technology. Impact.",
    },
    ogImage: "",
  },
  homeSections: Object.fromEntries(HOME_SECTIONS.map((s) => [s, true])) as Record<HomeSection, boolean>,
  availability: {
    enabled: false,
    label: { fr: "Disponible pour de nouveaux projets", en: "Available for new projects" },
  },
  analytics: { plausibleDomain: "" },
};

/** Deep-merge stored settings over defaults so new keys never break old rows. */
export function normalizeSettings(raw: unknown): SiteSettings {
  const base = structuredClone(DEFAULT_SETTINGS);
  if (!raw || typeof raw !== "object") return base;
  const merged = deepMerge(base as unknown as Record<string, unknown>, raw as Record<string, unknown>);
  const parsed = siteSettingsSchema.safeParse(merged);
  return parsed.success ? parsed.data : base;
}

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>) {
  for (const [key, value] of Object.entries(source)) {
    const current = target[key];
    if (value && typeof value === "object" && !Array.isArray(value) && current && typeof current === "object") {
      target[key] = deepMerge({ ...(current as Record<string, unknown>) }, value as Record<string, unknown>);
    } else if (value !== undefined) {
      target[key] = value;
    }
  }
  return target;
}
