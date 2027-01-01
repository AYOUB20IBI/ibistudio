import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { posts, projects, services } from "@/db/schema";
import { HIDDEN_CATEGORY_KEYS, HIDDEN_SERVICE_KEYS, SERVICE_SUCCESSORS } from "@/config/site";
import { locales, type Locale } from "@/i18n/routing";
import { localizedUrl, pageTexts, truncate, type Href } from "@/lib/seo";
import { DESCRIPTION_LENGTH, isWeakAlt, TITLE_LENGTH, titleSuffix, within, wordCount } from "@/lib/seo-rules";
import { SEO_PAGES, type SeoPageKey } from "@/lib/validation/settings";
import { officialProfiles } from "@/lib/schema";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { requireAdmin } from "@/server/auth/guard";
import frMessages from "../../../../messages/fr.json";
import enMessages from "../../../../messages/en.json";

const MESSAGES: Record<Locale, typeof frMessages> = { fr: frMessages, en: enMessages };

/** Everything indexable, straight from the database so a saved change shows at once. */
async function loadContent() {
  const db = getDb();
  const [allProjects, allServices, allPosts] = await Promise.all([
    db.query.projects.findMany({
      where: eq(projects.status, "published"),
      orderBy: [asc(projects.sortOrder)],
      with: { translations: true, category: true, images: true },
    }),
    db.query.services.findMany({ where: eq(services.status, "published"), orderBy: [asc(services.sortOrder)], with: { translations: true } }),
    db.query.posts.findMany({ where: eq(posts.status, "published"), orderBy: [desc(posts.publishedAt)], with: { translations: true } }),
  ]);
  const keys = new Set(allServices.map((s) => s.key));
  return {
    projects: allProjects.filter((p) => !p.category || !HIDDEN_CATEGORY_KEYS.includes(p.category.key)),
    services: allServices.filter((s) => !HIDDEN_SERVICE_KEYS.includes(s.key) && !(SERVICE_SUCCESSORS[s.key] && keys.has(SERVICE_SUCCESSORS[s.key]))),
    posts: allPosts,
  };
}

/* ───────────── Score ───────────── */

export type SeoCheck = { label: string; ok: boolean; weight: number; advice: string; href?: string };
export type SeoPageAudit = {
  id: string;
  group: "Pages" | "Services" | "Projets" | "Articles";
  name: string;
  locale: Locale;
  url: string;
  editHref: string;
  score: number;
  checks: SeoCheck[];
};
export type SeoArea = { name: string; score: number; share: number; checks: SeoCheck[] };

const scoreOf = (checks: SeoCheck[]) => {
  const total = checks.reduce((n, c) => n + c.weight, 0);
  return total ? Math.round((100 * checks.reduce((n, c) => n + (c.ok ? c.weight : 0), 0)) / total) : 100;
};

const PAGE_HREF: Record<SeoPageKey, Href> = {
  services: "/services",
  projects: "/projets",
  pricing: "/tarifs",
  france: "/developpeur-web-france",
  studio: "/studio",
  blog: "/blog",
  quote: "/devis",
  contact: "/contact",
};
const PAGE_NAME: Record<SeoPageKey, string> = { services: "Services", projects: "Réalisations", pricing: "Tarifs", france: "Freelance France", studio: "Studio", blog: "Blog", quote: "Devis", contact: "Contact" };

type Draft = Omit<SeoPageAudit, "score" | "checks"> & { title: string; description: string; extra: SeoCheck[] };

const wordsCheck = (text: string, min: number): SeoCheck => {
  const n = wordCount(text);
  return { label: `Texte de ${min} mots ou plus`, ok: n >= min, weight: 2, advice: `La page contient ${n} mots. Ajoutez des informations utiles et réelles.` };
};
const altCheck = (label: string, alts: (string | null)[]): SeoCheck => {
  const weak = alts.filter(isWeakAlt).length;
  return { label, ok: weak === 0, weight: 2, advice: `${weak} image(s) sans texte alternatif descriptif.`, href: "/admin/seo/images" };
};

export async function getSeoAudit() {
  await requireAdmin();
  const [settings, content] = await Promise.all([loadSettingsForEdit(), loadContent()]);
  const suffix = titleSuffix(settings.studioName);
  const drafts: Draft[] = [];

  for (const l of locales) {
    const m = MESSAGES[l];
    drafts.push({
      id: "home", group: "Pages", name: "Accueil", locale: l, url: localizedUrl(l, "/"), editHref: "/admin/seo/textes",
      title: settings.seo.title[l], description: settings.seo.description[l], extra: [],
    });
    for (const key of SEO_PAGES) {
      if ((key === "blog" && !content.posts.length) || (key === "pricing" && !settings.pricing.enabled)) continue;
      const texts = pageTexts(settings, key, l, m.meta[key]);
      drafts.push({
        id: key, group: "Pages", name: PAGE_NAME[key], locale: l, url: localizedUrl(l, PAGE_HREF[key]), editHref: "/admin/seo/textes",
        title: texts.title + suffix, description: texts.description, extra: [],
      });
    }
    for (const s of content.services) {
      const tr = s.translations.find((t) => t.locale === l);
      if (!tr) continue;
      const extra = (m.serviceDetails as Record<string, { seoTitle: string; seoDescription: string } | undefined>)[s.key];
      drafts.push({
        id: s.id, group: "Services", name: tr.title, locale: l, editHref: `/admin/services/${s.id}`,
        url: localizedUrl(l, { pathname: "/services/[slug]", params: { slug: tr.slug } }),
        title: (tr.seoTitle || extra?.seoTitle || tr.title) + suffix,
        description: tr.seoDescription || extra?.seoDescription || truncate(tr.shortDescription),
        extra: [wordsCheck([tr.shortDescription, tr.description, ...(tr.features ?? []), extra ? JSON.stringify(extra) : ""].join(" "), 120)],
      });
    }
    for (const p of content.projects) {
      const tr = p.translations.find((t) => t.locale === l);
      if (!tr) continue;
      drafts.push({
        id: p.id, group: "Projets", name: tr.title, locale: l, editHref: `/admin/projets/${p.id}`,
        url: localizedUrl(l, { pathname: "/projets/[slug]", params: { slug: tr.slug } }),
        title: (tr.seoTitle || tr.title) + suffix,
        description: tr.seoDescription || tr.excerpt || truncate(tr.description),
        extra: [
          wordsCheck(`${tr.excerpt} ${tr.description}`, 60),
          altCheck("Images décrites (texte alternatif)", [...(p.coverImage ? [tr.coverAlt] : []), ...p.images.map((i) => (l === "fr" ? i.altFr : i.altEn))]),
        ],
      });
    }
    for (const p of content.posts) {
      const tr = p.translations.find((t) => t.locale === l);
      if (!tr) continue;
      drafts.push({
        id: p.id, group: "Articles", name: tr.title, locale: l, editHref: `/admin/blog/${p.id}`,
        url: localizedUrl(l, { pathname: "/blog/[slug]", params: { slug: tr.slug } }),
        title: (tr.seoTitle || tr.title) + suffix,
        description: tr.seoDescription || tr.excerpt || truncate(tr.content),
        extra: [wordsCheck(tr.content, 300), ...(p.coverImage ? [altCheck("Image de couverture décrite", [tr.coverAlt])] : [])],
      });
    }
  }

  const uses = (field: "title" | "description", d: Draft) => drafts.filter((o) => o.locale === d.locale && o[field] === d[field]).length;
  const pages: SeoPageAudit[] = drafts.map(({ title, description, extra, ...d }, i) => {
    const checks: SeoCheck[] = [
      {
        label: `Titre de ${TITLE_LENGTH.min} à ${TITLE_LENGTH.max} caractères`, ok: within(title, TITLE_LENGTH), weight: 3,
        advice: `« ${title} » fait ${title.length} caractères.`,
      },
      {
        label: `Description de ${DESCRIPTION_LENGTH.min} à ${DESCRIPTION_LENGTH.max} caractères`, ok: within(description, DESCRIPTION_LENGTH), weight: 3,
        advice: `La description fait ${description.length} caractères.`,
      },
      {
        label: "Titre et description uniques", ok: uses("title", drafts[i]) === 1 && uses("description", drafts[i]) === 1, weight: 2,
        advice: "Une autre page utilise le même titre ou la même description.",
      },
      ...extra,
    ];
    return { ...d, checks, score: scoreOf(checks) };
  });

  const b = settings.business;
  const { ai, schemas, verification } = settings.seo;
  const visibility: SeoCheck[] = [
    { label: "Google Search Console reliée", ok: Boolean(verification.google) || verification.googleByDns, weight: 3, advice: "Ajoutez le code de vérification de Google Search Console.", href: "/admin/seo/google" },
    { label: "Bing Webmaster Tools relié", ok: Boolean(verification.bing), weight: 1, advice: "Bing alimente aussi plusieurs assistants IA.", href: "/admin/seo/google" },
    { label: "Tous les schémas activés", ok: Object.values(schemas).every(Boolean), weight: 2, advice: "Un ou plusieurs schémas sont désactivés.", href: "/admin/seo/schemas" },
    { label: "Assistants IA autorisés (réponses avec lien)", ok: ai.search, weight: 2, advice: "ChatGPT, Perplexity et Claude ne peuvent pas citer le site.", href: "/admin/seo/schemas" },
    { label: "Fichier llms.txt publié", ok: ai.llms, weight: 1, advice: "Activez le résumé du site pour les IA.", href: "/admin/seo/schemas" },
    { label: "Trois articles de blog ou plus", ok: content.posts.length >= 3, weight: 3, advice: `${content.posts.length} article(s) publié(s). Le blog répond aux questions que les clients cherchent.`, href: "/admin/blog" },
  ];
  const google: SeoCheck[] = [
    { label: "Lien de la fiche Google", ok: Boolean(b.googleProfileUrl), weight: 4, advice: "Créez la fiche Google Business, puis collez son lien.", href: "/admin/seo/google" },
    { label: "Lien pour laisser un avis", ok: Boolean(b.googleReviewUrl), weight: 2, advice: "Collez le lien « Demander des avis » de la fiche.", href: "/admin/seo/google" },
    { label: "Téléphone et e-mail", ok: Boolean(settings.phone && settings.email), weight: 2, advice: "Renseignez les coordonnées.", href: "/admin/parametres" },
    { label: "Ville et zone desservie", ok: Boolean(b.city && b.areaServed.fr && b.areaServed.en), weight: 2, advice: "Renseignez la ville et la zone desservie.", href: "/admin/seo/google" },
    { label: "Horaires d’ouverture", ok: b.hours.some((h) => h.open), weight: 1, advice: "Indiquez les mêmes horaires que sur la fiche Google.", href: "/admin/seo/google" },
    { label: "Un profil officiel ou plus (réseau social, annuaire)", ok: officialProfiles(settings).some((u) => u !== b.googleProfileUrl), weight: 2, advice: "Ajoutez Instagram, LinkedIn ou un autre profil réel.", href: "/admin/parametres" },
  ];

  const average = pages.length ? Math.round(pages.reduce((n, p) => n + p.score, 0) / pages.length) : 0;
  const areas: SeoArea[] = [
    { name: "Pages et contenus", score: average, share: 60, checks: [] },
    { name: "Google et IA", score: scoreOf(visibility), share: 25, checks: visibility },
    { name: "Présence locale", score: scoreOf(google), share: 15, checks: google },
  ];
  const score = Math.round(areas.reduce((n, a) => n + a.score * a.share, 0) / 100);
  return { score, areas, pages: pages.toSorted((x, y) => x.score - y.score) };
}

/* ───────────── Images ───────────── */

export type SeoImage = {
  /** What the texts belong to: a project or article cover, or a gallery image. */
  kind: "project" | "gallery" | "post";
  id: string;
  url: string;
  owner: string;
  place: string;
  altFr: string;
  altEn: string;
  suggestion: { fr: string; en: string };
};

const subject = (title: string) => title.split(" — ")[0].trim();

export async function listSeoImages(): Promise<SeoImage[]> {
  await requireAdmin();
  const content = await loadContent();
  const both = <T extends { locale: string }>(rows: T[]) => ({ fr: rows.find((t) => t.locale === "fr"), en: rows.find((t) => t.locale === "en") });
  return [
    ...content.projects.flatMap((p): SeoImage[] => {
      const { fr, en } = both(p.translations);
      const names = { fr: subject(fr?.title ?? en?.title ?? ""), en: subject(en?.title ?? fr?.title ?? "") };
      const owner = fr?.title ?? en?.title ?? "";
      return [
        ...(p.coverImage
          ? [{ kind: "project" as const, id: p.id, url: p.coverImage, owner, place: "Image principale", altFr: fr?.coverAlt ?? "", altEn: en?.coverAlt ?? "", suggestion: { fr: `Page d’accueil du site ${names.fr}`, en: `Homepage of the ${names.en} website` } }]
          : []),
        ...p.images
          .toSorted((a, b) => a.sortOrder - b.sortOrder)
          .map((i, n) => ({ kind: "gallery" as const, id: i.id, url: i.url, owner, place: `Galerie, image ${n + 1}`, altFr: i.altFr ?? "", altEn: i.altEn ?? "", suggestion: { fr: `Capture du site ${names.fr} : `, en: `Screenshot of the ${names.en} website: ` } })),
      ];
    }),
    ...content.posts.flatMap((p): SeoImage[] => {
      const { fr, en } = both(p.translations);
      return p.coverImage
        ? [{ kind: "post", id: p.id, url: p.coverImage, owner: fr?.title ?? "", place: "Couverture d’article", altFr: fr?.coverAlt ?? "", altEn: en?.coverAlt ?? "", suggestion: { fr: fr?.title ?? "", en: en?.title ?? "" } }]
        : [];
    }),
  ];
}
