"use client";

import { ExternalLink } from "lucide-react";
import { useWatch } from "react-hook-form";
import { BUSINESS_TYPES, SCHEMA_TYPES, SEO_PAGES, type SchemaType, type SeoPageKey, type SiteSettings } from "@/lib/validation/settings";
import { titleSuffix } from "@/lib/seo-rules";
import { SearchPreview } from "../seo/search-preview";
import { AButton, ALink, AInput, LocaleTabs, Panel } from "../ui";
import { FormActions } from "../form-kit";
import { useSettingsForm } from "./settings-form";

const PAGES: Record<SeoPageKey, { label: string; fr: string; en: string }> = {
  services: { label: "Services", fr: "/services", en: "/en/services" },
  projects: { label: "Réalisations", fr: "/realisations", en: "/en/projects" },
  pricing: { label: "Tarifs", fr: "/tarifs", en: "/en/pricing" },
  france: { label: "Freelance France", fr: "/developpeur-web-france", en: "/en/web-developer-france" },
  studio: { label: "Studio", fr: "/studio", en: "/en/studio" },
  blog: { label: "Blog", fr: "/blog", en: "/en/blog" },
  quote: { label: "Devis", fr: "/devis", en: "/en/quote" },
  contact: { label: "Contact", fr: "/contact", en: "/en/contact" },
};

type PageTexts = Record<SeoPageKey, { title: string; description: string }>;

/* ───────────── Titles and descriptions ───────────── */

export function SeoForm({ defaults, builtIn }: { defaults: SiteSettings; builtIn: { fr: PageTexts; en: PageTexts } }) {
  const { form, onSubmit, pending, k } = useSettingsForm(defaults, "seo");
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Panel title="Page d’accueil" description="Le titre et la description les plus importants du site.">
        <LocaleTabs>
          {(l) => (
            <div className="grid gap-5">
              {k.text(`seo.title.${l}`, "Titre")}
              {k.text(`seo.description.${l}`, "Description", { textarea: true, rows: 3 })}
              <SearchPreview control={form.control} title={[`seo.title.${l}`]} description={[`seo.description.${l}`]} path={l === "fr" ? "/" : "/en"} />
            </div>
          )}
        </LocaleTabs>
      </Panel>
      <Panel title="Autres pages" description="Laissez vide pour garder le texte intégré au site, affiché en gris.">
        <LocaleTabs>
          {(l) => (
            <div className="divide-y divide-line">
              {SEO_PAGES.map((p) => (
                <fieldset key={p} className="grid gap-5 py-6 first:pt-0 last:pb-0 lg:grid-cols-2">
                  <legend className="sr-only">{PAGES[p].label}</legend>
                  <div className="grid content-start gap-4">
                    <p className="font-display font-semibold" aria-hidden>{PAGES[p].label}</p>
                    {k.text(`seo.pages.${p}.title.${l}`, "Titre", { placeholder: builtIn[l][p].title })}
                    {k.text(`seo.pages.${p}.description.${l}`, "Description", { textarea: true, rows: 3, placeholder: builtIn[l][p].description })}
                  </div>
                  <div className="lg:pt-10">
                    <SearchPreview
                      control={form.control}
                      title={[`seo.pages.${p}.title.${l}`]}
                      description={[`seo.pages.${p}.description.${l}`]}
                      fallback={builtIn[l][p]}
                      suffix={titleSuffix(defaults.studioName)}
                      path={PAGES[p][l]}
                    />
                  </div>
                </fieldset>
              ))}
            </div>
          )}
        </LocaleTabs>
        <p className="mt-6 text-sm text-muted">Les projets, les services et les articles ont leur titre et leur description SEO dans leur propre fiche.</p>
      </Panel>
      <Panel title="Partage sur les réseaux" description="Image affichée quand on partage un lien du site (1200×630 px). Sans image, celle du site est utilisée.">
        {k.image("seo.ogImage", "Image de partage")}
      </Panel>
      <FormActions pending={pending} />
    </form>
  );
}

/* ───────────── Google ───────────── */

const TYPE_LABELS: Record<(typeof BUSINESS_TYPES)[number], string> = {
  ProfessionalService: "Service professionnel (freelance, studio)",
  LocalBusiness: "Commerce ou entreprise locale",
  Organization: "Organisation sans adresse publique",
};
const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export function BusinessForm({ defaults }: { defaults: SiteSettings }) {
  const { form, onSubmit, pending, k } = useSettingsForm(defaults, "business");
  const hours = useWatch({ control: form.control, name: "business.hours" });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Panel
        title="Fiche Google Business"
        description="Google My Business s’appelle maintenant Google Business Profile."
        actions={
          <ALink href="https://business.google.com/" tone="outline" target="_blank" rel="noopener noreferrer">
            Ouvrir Google Business <ExternalLink className="size-3.5" aria-hidden />
          </ALink>
        }
      >
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("business.googleProfileUrl", "Lien de la fiche", { type: "url", placeholder: "https://maps.app.goo.gl/…", hint: "Dans Google Maps, ouvrez votre fiche puis « Partager »." })}
          {k.text("business.googleReviewUrl", "Lien pour laisser un avis", { type: "url", placeholder: "https://g.page/r/…/review", hint: "Dans la fiche : « Demander des avis »." })}
        </div>
        <p className="mt-4 text-sm text-muted">
          Ces liens apparaissent dans le pied de page et dans les données lues par Google. Le nom, le téléphone et l’adresse doivent être identiques sur la fiche et sur le site.
        </p>
      </Panel>

      <Panel title="Entreprise" description="Seuls les champs remplis sont transmis à Google. Le nom, l’e-mail et le téléphone viennent des Paramètres.">
        <div className="grid gap-5 md:grid-cols-2">
          {k.select("business.type", "Type d’entreprise", BUSINESS_TYPES.map((t) => ({ value: t, label: TYPE_LABELS[t] })))}
          {k.text("business.legalName", "Nom légal", { hint: "Auto-entrepreneur : votre nom et prénom. Affiché dans les mentions légales." })}
          {k.text("business.street", "Rue et numéro", { hint: "Laissez vide si vous ne recevez pas de clients sur place." })}
          {k.text("business.postalCode", "Code postal")}
          {k.text("business.city", "Ville")}
          {k.text("business.region", "Région")}
          {k.text("business.country", "Pays (code à 2 lettres)", { placeholder: "MA" })}
          {k.text("business.foundingYear", "Année de création", { placeholder: "2024" })}
          {k.text("business.latitude", "Latitude", { placeholder: "33.5731" })}
          {k.text("business.longitude", "Longitude", { placeholder: "-7.5898" })}
          {k.text("business.areaServed.fr", "Zone desservie (FR)", { hint: "Villes ou pays séparés par des virgules." })}
          {k.text("business.areaServed.en", "Zone desservie (EN)")}
          {k.text("business.priceRange", "Gamme de prix", { placeholder: "MAD" })}
        </div>
      </Panel>

      <Panel title="Horaires" description="Les mêmes que sur la fiche Google. Cochez les jours ouverts.">
        <ul className="divide-y divide-line">
          {DAYS.map((day, i) => {
            const error = k.err(`business.hours.${i}.from`) ?? k.err(`business.hours.${i}.to`);
            return (
              <li key={day} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 first:pt-0 last:pb-0">
                <div className="w-32">{k.check(`business.hours.${i}.open`, day)}</div>
                {hours[i]?.open ? (
                  <div className="flex items-center gap-2 text-sm">
                    <AInput type="time" aria-label={`${day}, ouverture`} aria-invalid={!!error} className="w-32" {...form.register(`business.hours.${i}.from`)} />
                    <span>à</span>
                    <AInput type="time" aria-label={`${day}, fermeture`} aria-invalid={!!error} className="w-32" {...form.register(`business.hours.${i}.to`)} />
                  </div>
                ) : (
                  <span className="text-sm text-muted">Non indiqué</span>
                )}
                {error && <p role="alert" className="text-xs font-medium text-red">{error}</p>}
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel title="Autres profils officiels" description="Annuaires, Clutch, Malt, YouTube… Un lien par ligne. Les réseaux sociaux des Paramètres sont ajoutés automatiquement.">
        {k.text("business.profiles", "Liens", { textarea: true, rows: 4, placeholder: "https://…" })}
      </Panel>

      <Panel
        title="Search Console et Bing"
        description="Prouvez à Google et à Bing que le site est à vous, puis envoyez-leur le plan du site : /sitemap.xml"
        actions={
          <ALink href="https://search.google.com/search-console" tone="outline" target="_blank" rel="noopener noreferrer">
            Search Console <ExternalLink className="size-3.5" aria-hidden />
          </ALink>
        }
      >
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("seo.verification.google", "Code Google", { mono: true, hint: "Méthode « Balise HTML ». Vous pouvez coller la balise entière." })}
          {k.text("seo.verification.bing", "Code Bing", { mono: true, hint: "Méthode « Balise meta HTML »." })}
          <div className="md:col-span-2">{k.check("seo.verification.googleByDns", "Le site est déjà validé dans Search Console par le nom de domaine (DNS)")}</div>
        </div>
      </Panel>
      <FormActions pending={pending} />
    </form>
  );
}

/* ───────────── Schemas and AI ───────────── */

const SCHEMAS: Record<SchemaType, string> = {
  organization: "Entreprise (nom, contact, adresse, horaires, services)",
  website: "Site web",
  services: "Services",
  projects: "Réalisations",
  articles: "Articles de blog",
  faq: "Questions fréquentes",
  breadcrumbs: "Fil d’Ariane",
};

const TODO = "À REMPLACER";
const MODELS = [
  { label: "Personne", data: { "@context": "https://schema.org", "@type": "Person", name: TODO, jobTitle: TODO, url: "https://www.ibistudio.me", sameAs: [TODO] } },
  { label: "Événement", data: { "@context": "https://schema.org", "@type": "Event", name: TODO, startDate: TODO, location: { "@type": "Place", name: TODO, address: TODO } } },
  { label: "Vidéo", data: { "@context": "https://schema.org", "@type": "VideoObject", name: TODO, description: TODO, thumbnailUrl: TODO, uploadDate: TODO, contentUrl: TODO } },
];

export function VisibilityForm({ defaults }: { defaults: SiteSettings }) {
  const { form, onSubmit, pending, k } = useSettingsForm(defaults, "visibility");
  const addModel = (model: object) => {
    const current = form.getValues("seo.customJsonLd").trim();
    let list: unknown[] = [];
    if (current) {
      try {
        const parsed: unknown = JSON.parse(current);
        list = Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        form.setError("seo.customJsonLd", { message: "jsonld" });
        return;
      }
    }
    form.setValue("seo.customJsonLd", JSON.stringify(list.length ? [...list, model] : model, null, 2), { shouldDirty: true });
  };
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Panel title="Schémas automatiques" description="Données structurées (schema.org) créées à partir du contenu du site.">
        <div className="grid gap-3 md:grid-cols-2">
          {SCHEMA_TYPES.map((s) => (
            <div key={s}>{k.check(`seo.schemas.${s}`, SCHEMAS[s])}</div>
          ))}
        </div>
      </Panel>
      <Panel title="Ajouter un schéma" description="Ajouté à la page d’accueil. Décrivez seulement des informations vraies et visibles sur le site.">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Partir d’un modèle :</span>
          {MODELS.map((m) => (
            <AButton key={m.label} tone="outline" onClick={() => addModel(m.data)}>{m.label}</AButton>
          ))}
        </div>
        {k.text("seo.customJsonLd", "Code JSON-LD", { textarea: true, rows: 12, mono: true, hint: "Un objet, ou une liste d’objets entre [ ]. Sans balise <script>." })}
      </Panel>
      <Panel title="Assistants IA" description="ChatGPT, Gemini, Claude, Perplexity… Ils lisent le site seulement si vous les y autorisez.">
        <div className="grid gap-3">
          {k.check("seo.ai.search", "Autoriser les assistants à lire le site pour répondre et donner le lien")}
          {k.check("seo.ai.training", "Autoriser aussi la collecte pour entraîner les modèles (GPTBot, ClaudeBot, Google-Extended…)")}
          {k.check("seo.ai.llms", "Publier /llms.txt, le résumé du site pour les IA (services, réalisations, FAQ, contact)")}
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {k.text("seo.ai.summary.fr", "Présentation pour les IA (FR)", { textarea: true, rows: 7, hint: "Qui vous êtes, ce que vous faites, pour qui, où. Des faits, pas de slogans." })}
          {k.text("seo.ai.summary.en", "Présentation pour les IA (EN)", { textarea: true, rows: 7 })}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <ALink href="/llms.txt" tone="outline" target="_blank" prefetch={false}>Voir llms.txt <ExternalLink className="size-3.5" aria-hidden /></ALink>
          <ALink href="/robots.txt" tone="outline" target="_blank" prefetch={false}>Voir robots.txt <ExternalLink className="size-3.5" aria-hidden /></ALink>
        </div>
      </Panel>
      <FormActions pending={pending} />
    </form>
  );
}
