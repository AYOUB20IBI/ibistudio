"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HOME_SECTIONS, siteSettingsSchema, type SiteSettings } from "@/lib/validation/settings";
import { saveSettings } from "@/server/actions/admin/settings";
import { Panel } from "../ui";
import { FormActions, formKit } from "../form-kit";

const SECTION_LABELS: Record<(typeof HOME_SECTIONS)[number], string> = {
  technologies: "02 · Technologies",
  projects: "03 · Projets sélectionnés",
  services: "04 · Services",
  branding: "05 · Logos & branding",
  why: "06 · Pourquoi IBISTUDIO",
  process: "07 · Processus",
  testimonials: "08 · Témoignages",
  faq: "09 · FAQ",
  contact: "10 · Appel à l’action contact",
};

function useSettingsForm(defaults: SiteSettings, section: "general" | "seo") {
  const form = useForm<SiteSettings>({ resolver: zodResolver(siteSettingsSchema), defaultValues: defaults });
  const router = useRouter();
  const [pending, start] = useTransition();
  const onSubmit = form.handleSubmit(
    (values) =>
      start(async () => {
        const res = await saveSettings(values, section);
        if (!res.ok) {
          toast.error(res.error);
          for (const [k, m] of Object.entries(res.fieldErrors ?? {})) form.setError(k as Path<SiteSettings>, { message: m });
          return;
        }
        toast.success(res.message ?? "Enregistré.");
        router.refresh();
      }),
    () => toast.error("Vérifiez les champs signalés."),
  );
  return { form, onSubmit, pending, k: formKit(form) };
}

export function SettingsForm({ defaults }: { defaults: SiteSettings }) {
  const { onSubmit, pending, k } = useSettingsForm(defaults, "general");
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Panel title="Identité du studio">
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("studioName", "Nom du studio")}
          <div />
          {k.text("slogan.fr", "Slogan (FR)")}
          {k.text("slogan.en", "Slogan (EN)")}
          {k.text("description.fr", "Description (FR)", { textarea: true, rows: 3 })}
          {k.text("description.en", "Description (EN)", { textarea: true, rows: 3 })}
        </div>
      </Panel>
      <Panel title="Logos et favicon" description="Facultatif : les logos officiels intégrés au site sont utilisés par défaut.">
        <div className="grid gap-6 lg:grid-cols-3">
          {k.image("logoLight", "Logo (fond clair)")}
          {k.image("logoDark", "Logo (fond sombre)")}
          {k.image("favicon", "Favicon")}
        </div>
      </Panel>
      <Panel title="Coordonnées" description="Seules les coordonnées renseignées sont affichées sur le site (aucune valeur fictive).">
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("email", "E-mail public", { type: "email" })}
          {k.text("phone", "Téléphone", { type: "tel", placeholder: "+212 …" })}
          {k.text("whatsapp", "WhatsApp", { type: "tel", placeholder: "+212 …", hint: "Numéro au format international." })}
          <div />
          {k.text("address.fr", "Adresse (FR)")}
          {k.text("address.en", "Adresse (EN)")}
        </div>
      </Panel>
      <Panel title="Réseaux sociaux">
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("social.instagram", "Instagram", { type: "url", placeholder: "https://instagram.com/…" })}
          {k.text("social.facebook", "Facebook", { type: "url", placeholder: "https://facebook.com/…" })}
          {k.text("social.linkedin", "LinkedIn", { type: "url", placeholder: "https://linkedin.com/…" })}
          {k.text("social.github", "GitHub", { type: "url", placeholder: "https://github.com/…" })}
          {k.text("social.behance", "Behance", { type: "url", placeholder: "https://behance.net/…" })}
        </div>
      </Panel>
      <Panel title="Page d’accueil" description="Sections affichées sur la page d’accueil.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_SECTIONS.map((s) => (
            <div key={s}>{k.check(`homeSections.${s}`, SECTION_LABELS[s])}</div>
          ))}
        </div>
      </Panel>
      <Panel title="Disponibilité">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">{k.check("availability.enabled", "Afficher le badge de disponibilité")}</div>
          {k.text("availability.label.fr", "Libellé (FR)")}
          {k.text("availability.label.en", "Libellé (EN)")}
        </div>
      </Panel>
      <Panel title="Statistiques de visite">
        {k.text("analytics.plausibleDomain", "Domaine Plausible", { placeholder: "ibistudio.ma", hint: "Laisser vide pour désactiver. Plausible ne dépose pas de cookie." })}
      </Panel>
      <FormActions pending={pending} />
    </form>
  );
}

export function SeoForm({ defaults }: { defaults: SiteSettings }) {
  const { onSubmit, pending, k } = useSettingsForm(defaults, "seo");
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Panel title="Référencement par défaut" description="Utilisé lorsqu’une page n’a pas de titre ou de description SEO spécifique.">
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("seo.title.fr", "Titre (FR)", { hint: "60 caractères environ." })}
          {k.text("seo.title.en", "Titre (EN)")}
          {k.text("seo.description.fr", "Description (FR)", { textarea: true, rows: 3, hint: "155 caractères environ." })}
          {k.text("seo.description.en", "Description (EN)", { textarea: true, rows: 3 })}
        </div>
      </Panel>
      <Panel title="Partage sur les réseaux" description="Image Open Graph par défaut (1200×630 px).">
        {k.image("seo.ogImage", "Image Open Graph")}
      </Panel>
      <FormActions pending={pending} />
    </form>
  );
}
