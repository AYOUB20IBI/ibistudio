"use client";

import { ExternalLink } from "lucide-react";
import { PLAN_KEYS, type PlanKey, type SiteSettings } from "@/lib/validation/settings";
import { ALink, LocaleTabs, Panel } from "../ui";
import { FormActions } from "../form-kit";
import { useSettingsForm } from "./settings-form";

const PLAN_LABELS: Record<PlanKey, string> = {
  landing: "1 · Landing page",
  website: "2 · Site vitrine",
  shop: "3 · Boutique en ligne",
  software: "4 · Application ou logiciel",
  maintenance: "5 · Maintenance",
};

export function PricingForm({ defaults }: { defaults: SiteSettings }) {
  const { onSubmit, pending, k } = useSettingsForm(defaults, "pricing");
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Panel
        title="Affichage"
        description="Les dirhams sont affichés en français, les euros en anglais et sur la page France."
        actions={<ALink href="/tarifs" tone="outline" target="_blank" prefetch={false}>Voir la page <ExternalLink className="size-3.5" aria-hidden /></ALink>}
      >
        <div className="grid gap-5">
          {k.check("pricing.enabled", "Afficher les tarifs sur le site")}
          <div className="grid gap-5 md:grid-cols-2">
            {k.text("pricing.note.fr", "Note sous les tarifs (FR)", { textarea: true, rows: 3 })}
            {k.text("pricing.note.en", "Note sous les tarifs (EN)", { textarea: true, rows: 3 })}
          </div>
        </div>
      </Panel>
      {PLAN_KEYS.map((p) => (
        <Panel key={p} title={PLAN_LABELS[p]}>
          <div className="grid gap-5">
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              {k.check(`pricing.plans.${p}.visible`, "Afficher cette offre")}
              {k.check(`pricing.plans.${p}.popular`, "Mettre en avant")}
              {k.check(`pricing.plans.${p}.monthly`, "Prix par mois")}
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {k.text(`pricing.plans.${p}.mad`, "À partir de (DH)", { placeholder: "3900", hint: "Chiffres seulement. Vide = « Sur devis »." })}
              {k.text(`pricing.plans.${p}.eur`, "À partir de (€)", { placeholder: "490" })}
            </div>
            <LocaleTabs>
              {(l) => (
                <div className="grid gap-5">
                  {k.text(`pricing.plans.${p}.name.${l}`, "Nom")}
                  {k.text(`pricing.plans.${p}.summary.${l}`, "Pour qui", { textarea: true, rows: 2 })}
                  {k.text(`pricing.plans.${p}.features.${l}`, "Ce qui est compris", { textarea: true, rows: 6, hint: "Un point par ligne." })}
                </div>
              )}
            </LocaleTabs>
          </div>
        </Panel>
      ))}
      <FormActions pending={pending} />
    </form>
  );
}

export function AdsForm({ defaults }: { defaults: SiteSettings }) {
  const { onSubmit, pending, k } = useSettingsForm(defaults, "ads");
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Panel
        title="Balises Google"
        description="Dès qu’un identifiant est rempli, un bandeau demande l’accord du visiteur. Rien n’est chargé avant son accord, et la politique de confidentialité s’adapte."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("ads.analyticsId", "Google Analytics", { mono: true, placeholder: "G-XXXXXXXXXX", hint: "Analytics → Administration → Flux de données → ID de mesure." })}
          {k.text("ads.adsId", "Google Ads", { mono: true, placeholder: "AW-123456789", hint: "Le début du « send_to », avant la barre /." })}
        </div>
      </Panel>
      <Panel title="Conversions Google Ads" description="Dans Google Ads : Objectifs → Conversions → créez une action par ligne, puis collez ici sa valeur « send_to ». Facultatif si vous importez les conversions depuis Analytics.">
        <div className="grid gap-5 md:grid-cols-3">
          {k.text("ads.leadLabel", "Formulaire envoyé", { mono: true, placeholder: "AW-123456789/AbCd" })}
          {k.text("ads.whatsappLabel", "Clic WhatsApp", { mono: true, placeholder: "AW-123456789/EfGh" })}
          {k.text("ads.callLabel", "Clic téléphone", { mono: true, placeholder: "AW-123456789/IjKl" })}
        </div>
      </Panel>
      <FormActions pending={pending} />
    </form>
  );
}
