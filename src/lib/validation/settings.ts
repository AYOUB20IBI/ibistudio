import { z } from "zod";

export const lines = (value: string) => value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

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
  "pricing",
  "testimonials",
  "faq",
  "contact",
] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

/** Pages whose search title and description can be overridden. Empty = built-in text. */
export const SEO_PAGES = ["services", "projects", "pricing", "france", "studio", "blog", "quote", "contact"] as const;
export type SeoPageKey = (typeof SEO_PAGES)[number];

export const SCHEMA_TYPES = ["organization", "website", "services", "projects", "articles", "faq", "breadcrumbs"] as const;
export type SchemaType = (typeof SCHEMA_TYPES)[number];

export const BUSINESS_TYPES = ["ProfessionalService", "LocalBusiness", "Organization"] as const;

const metaText = z.object({ title: loc, description: loc });

/** Accepts the bare code or the whole <meta> tag copied from Google or Bing. */
const verificationCode = z
  .string()
  .trim()
  .max(400)
  .transform((v) => /content=["']([^"']+)["']/i.exec(v)?.[1] ?? v)
  .refine((v) => /^[\w=.-]*$/.test(v), { error: "verification" });

const time = z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$|^$/, { error: "time" });
const coordinate = (limit: number) =>
  z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(Number(v)) <= limit), { error: "coordinate" });

export function parseCustomJsonLd(value: string): Record<string, unknown> | Record<string, unknown>[] | null {
  if (!value.trim()) return null;
  try {
    const data: unknown = JSON.parse(value);
    const nodes = Array.isArray(data) ? data : [data];
    const valid = nodes.length > 0 && nodes.every((n) => n && typeof n === "object" && !Array.isArray(n) && ("@type" in n || "@graph" in n));
    return valid ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Offers of the pricing section, in display order. */
export const PLAN_KEYS = ["landing", "website", "shop", "software", "maintenance"] as const;
export type PlanKey = (typeof PLAN_KEYS)[number];

const price = z.string().trim().regex(/^\d{0,7}$/, { error: "price" });
const longLoc = z.object({ fr: z.string().trim().max(1200), en: z.string().trim().max(1200) });
const planSchema = z.object({
  visible: z.boolean(),
  popular: z.boolean(),
  monthly: z.boolean(),
  /** Starting prices, digits only. Empty = on quote. */
  mad: price,
  eur: price,
  name: loc,
  summary: loc,
  /** One item per line. */
  features: longLoc,
});
type Plan = z.infer<typeof planSchema>;

const conversion = z.string().trim().regex(/^(AW-\d+\/[\w-]+)?$/, { error: "conversion" });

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
    tiktok: optUrlOrEmpty,
    linkedin: optUrlOrEmpty,
    github: optUrlOrEmpty,
    behance: optUrlOrEmpty,
  }),
  seo: z.object({
    title: loc,
    description: loc,
    ogImage: optUrlOrEmpty,
    pages: z.object(Object.fromEntries(SEO_PAGES.map((p) => [p, metaText])) as Record<SeoPageKey, typeof metaText>),
    verification: z.object({ google: verificationCode, googleByDns: z.boolean(), bing: verificationCode }),
    ai: z.object({
      /** Assistants that answer with links (ChatGPT search, Perplexity, Claude…). */
      search: z.boolean(),
      /** Robots that collect text to train models. */
      training: z.boolean(),
      llms: z.boolean(),
      summary: z.object({ fr: z.string().trim().max(1500), en: z.string().trim().max(1500) }),
    }),
    schemas: z.record(z.enum(SCHEMA_TYPES), z.boolean()),
    customJsonLd: z.string().trim().max(10000).refine((v) => v === "" || parseCustomJsonLd(v) !== null, { error: "jsonld" }).refine((v) => !v.includes("À REMPLACER"), { error: "placeholder" }),
  }),
  business: z.object({
    type: z.enum(BUSINESS_TYPES),
    legalName: z.string().trim().max(160),
    foundingYear: z.string().trim().regex(/^(19|20)\d{2}$|^$/, { error: "year" }),
    street: z.string().trim().max(200),
    postalCode: z.string().trim().max(20),
    city: z.string().trim().max(120),
    region: z.string().trim().max(120),
    country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, { error: "country" }),
    latitude: coordinate(90),
    longitude: coordinate(180),
    priceRange: z.string().trim().max(40),
    /** Comma-separated cities and countries. */
    areaServed: loc,
    googleProfileUrl: optUrlOrEmpty,
    googleReviewUrl: optUrlOrEmpty,
    /** Other official profiles, one URL per line. */
    profiles: z
      .string()
      .trim()
      .max(3000)
      .refine((v) => lines(v).every((l) => /^https?:\/\/\S+$/i.test(l)), { error: "urls" }),
    /** Monday to Sunday. */
    hours: z
      .array(
        z
          .object({ open: z.boolean(), from: time, to: time })
          .refine((h) => !h.open || (h.from !== "" && h.to !== "" && h.from < h.to), { error: "hours", path: ["from"] }),
      )
      .length(7),
  }),
  pricing: z.object({
    enabled: z.boolean(),
    note: loc,
    plans: z.object(Object.fromEntries(PLAN_KEYS.map((p) => [p, planSchema])) as Record<PlanKey, typeof planSchema>),
  }),
  /** Google Analytics and Google Ads. Empty = nothing is loaded. */
  ads: z.object({
    analyticsId: z.string().trim().toUpperCase().regex(/^(G-[A-Z0-9]+)?$/, { error: "analyticsId" }),
    adsId: z.string().trim().toUpperCase().regex(/^(AW-\d+)?$/, { error: "adsId" }),
    leadLabel: conversion,
    whatsappLabel: conversion,
    callLabel: conversion,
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

export type SettingsSection = "general" | "seo" | "business" | "visibility" | "pricing" | "ads";

const plan = (p: Partial<Plan> & Pick<Plan, "name" | "summary" | "features">): Plan => ({ visible: true, popular: false, monthly: false, mad: "", eur: "", ...p });

const DEFAULT_PLANS: Record<PlanKey, Plan> = {
  landing: plan({
    mad: "1900", eur: "250",
    name: { fr: "Landing page", en: "Landing page" },
    summary: { fr: "Une page pour une offre, une campagne ou un lancement.", en: "One page for an offer, a campaign or a launch." },
    features: {
      fr: "Une page sur mesure\nAdaptée au mobile\nFormulaire et bouton WhatsApp\nPrête pour Google Ads",
      en: "One custom page\nWorks on every phone\nForm and WhatsApp button\nReady for Google Ads",
    },
  }),
  website: plan({
    popular: true, mad: "3900", eur: "490",
    name: { fr: "Site vitrine", en: "Business website" },
    summary: { fr: "Pour présenter votre activité et recevoir des demandes.", en: "To present your business and receive enquiries." },
    features: {
      fr: "Jusqu’à 5 pages\nDesign à vos couleurs\nContenus modifiables par vous\nSEO de base : titres, sitemap, schémas\nPrise en main à la livraison",
      en: "Up to 5 pages\nDesign in your colours\nContent you can edit\nBasic SEO: titles, sitemap, schemas\nHands-on session at delivery",
    },
  }),
  shop: plan({
    mad: "7900", eur: "990",
    name: { fr: "Boutique en ligne", en: "Online store" },
    summary: { fr: "Pour vendre avec WooCommerce ou Shopify.", en: "To sell with WooCommerce or Shopify." },
    features: {
      fr: "Jusqu’à 20 produits ajoutés\nPaiement et livraison configurés\nGestion des commandes et du stock\nSEO des produits et catégories\nPrise en main à la livraison",
      en: "Up to 20 products added\nPayment and delivery set up\nOrder and stock management\nProduct and category SEO\nHands-on session at delivery",
    },
  }),
  software: plan({
    name: { fr: "Application ou logiciel", en: "App or software" },
    summary: { fr: "CRM, gestion, application mobile : un outil fait pour vous.", en: "CRM, management, mobile app: a tool made for you." },
    features: {
      fr: "Analyse de votre besoin\nMaquettes avant le développement\nDéveloppement par étapes\nComptes et droits d’accès\nDocumentation",
      en: "Analysis of your needs\nMockups before development\nStep-by-step development\nAccounts and access rights\nDocumentation",
    },
  }),
  maintenance: plan({
    monthly: true, mad: "350", eur: "49",
    name: { fr: "Maintenance", en: "Maintenance" },
    summary: { fr: "Un site à jour et surveillé, sans y penser.", en: "A site kept up to date and watched over." },
    features: {
      fr: "Mises à jour\nSauvegardes\nContrôles de sécurité\nPetites corrections",
      en: "Updates\nBackups\nSecurity checks\nSmall fixes",
    },
  }),
};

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
  social: { instagram: "", facebook: "", tiktok: "", linkedin: "", github: "", behance: "" },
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
    pages: Object.fromEntries(
      SEO_PAGES.map((p) => [p, { title: { fr: "", en: "" }, description: { fr: "", en: "" } }]),
    ) as SiteSettings["seo"]["pages"],
    verification: { google: "", googleByDns: false, bing: "" },
    ai: { search: true, training: true, llms: true, summary: { fr: "", en: "" } },
    schemas: Object.fromEntries(SCHEMA_TYPES.map((s) => [s, true])) as Record<SchemaType, boolean>,
    customJsonLd: "",
  },
  business: {
    type: "ProfessionalService",
    legalName: "",
    foundingYear: "",
    street: "",
    postalCode: "",
    city: "Casablanca",
    region: "Casablanca-Settat",
    country: "MA",
    latitude: "",
    longitude: "",
    priceRange: "",
    areaServed: { fr: "Casablanca, Maroc, France", en: "Casablanca, Morocco, France" },
    googleProfileUrl: "",
    googleReviewUrl: "",
    profiles: "",
    hours: Array.from({ length: 7 }, () => ({ open: false, from: "", to: "" })),
  },
  pricing: {
    /** Off until the owner chooses to show prices: no page, menu link, schema or sitemap entry. */
    enabled: false,
    note: {
      fr: "Prix de départ. Le montant final est fixé dans un devis écrit, avant de commencer. Nom de domaine, hébergement et abonnements en plus.",
      en: "Starting prices. The final amount is set in a written quote before we begin. Domain name, hosting and subscriptions are extra.",
    },
    plans: DEFAULT_PLANS,
  },
  ads: { analyticsId: "", adsId: "", leadLabel: "", whatsappLabel: "", callLabel: "" },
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

export const hasTracking = (s: SiteSettings) => Boolean(s.ads.analyticsId || s.ads.adsId);
