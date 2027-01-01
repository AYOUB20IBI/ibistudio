"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useFieldArray, useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { SITE_NAME } from "@/config/site";
import { titleSuffix } from "@/lib/seo-rules";
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, X } from "lucide-react";
import { projectSchema } from "@/lib/validation/admin";
import { saveProject, setProjectStatus } from "@/server/actions/admin/projects";
import { SearchPreview } from "../seo/search-preview";
import { MediaPicker, MediaThumb } from "../media";
import { AButton, AField, AInput, LocaleTabs, Panel, StatusBadge } from "../ui";
import { FormActions, formKit, localeErrors, SlugFromTitle, STATUS_OPTIONS, useSave } from "../form-kit";

type In = z.input<typeof projectSchema>;
type Option = { id: string; name: string };

export function ProjectForm({
  id,
  defaults,
  categories,
  services,
  technologies,
  publicHref,
}: {
  id: string | null;
  defaults: In;
  categories: Option[];
  services: Option[];
  technologies: string[];
  publicHref?: string;
}) {
  const form = useForm<In, unknown, z.output<typeof projectSchema>>({ resolver: zodResolver(projectSchema), defaultValues: defaults });
  const k = formKit(form);
  const { onSubmit, pending } = useSave(form, { id, base: "/admin/projets", save: saveProject });
  const gallery = useFieldArray({ control: form.control, name: "gallery" });
  const [picker, setPicker] = useState(false);
  const router = useRouter();
  const [toggling, startToggle] = useTransition();
  const status = defaults.status;

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Panel title="Contenu" description="Renseignez les deux langues : chaque version a son propre slug et son SEO.">
            <LocaleTabs errors={localeErrors(form.formState.errors)}>
              {(l) => (
                <div className="grid gap-5">
                  {k.text(`translations.${l}.title`, "Titre")}
                  <div className="flex flex-col gap-1.5">
                    {k.text(`translations.${l}.slug`, "Slug (URL)", { mono: true, hint: "Lettres minuscules, chiffres et tirets." })}
                    <SlugFromTitle form={form} from={`translations.${l}.title`} to={`translations.${l}.slug`} />
                  </div>
                  {k.text(`translations.${l}.excerpt`, "Résumé", { textarea: true, rows: 3, hint: "Affiché sur les cartes du portfolio (320 caractères max.)." })}
                  {k.text(`translations.${l}.description`, "Description détaillée", { textarea: true, rows: 12, hint: "Markdown simple : ## titres, listes -, **gras**, liens [texte](https://…)." })}
                  {k.text(`translations.${l}.coverAlt`, "Texte alternatif de l’image principale")}
                  <div className="grid gap-5 md:grid-cols-2">
                    {k.text(`translations.${l}.seoTitle`, "Titre SEO", { hint: "Laisser vide pour utiliser le titre." })}
                    {k.text(`translations.${l}.seoDescription`, "Description SEO", { hint: "Laisser vide pour utiliser le résumé." })}
                  </div>
                  <SearchPreview control={form.control} title={[`translations.${l}.seoTitle`, `translations.${l}.title`]} description={[`translations.${l}.seoDescription`, `translations.${l}.excerpt`]} suffix={titleSuffix(SITE_NAME)} path="/realisations/…" />
                </div>
              )}
            </LocaleTabs>
          </Panel>

          <Panel
            title="Galerie"
            description="Images affichées dans la page projet (lightbox)."
            actions={
              <AButton tone="outline" onClick={() => setPicker(true)}>
                <ImagePlus className="size-4" aria-hidden /> Ajouter des images
              </AButton>
            }
          >
            {gallery.fields.length ? (
              <ul className="space-y-3">
                {gallery.fields.map((f, i) => (
                  <li key={f.id} className="grid gap-3 border border-line p-3 sm:grid-cols-[6rem_1fr_auto]">
                    <MediaThumb item={{ url: f.url, kind: "image", altFr: f.altFr }} className="aspect-square" />
                    <div className="grid gap-2 md:grid-cols-2">
                      <AInput aria-label={`Texte alternatif FR, image ${i + 1}`} placeholder="Texte alternatif (FR)" {...form.register(`gallery.${i}.altFr`)} />
                      <AInput aria-label={`Texte alternatif EN, image ${i + 1}`} placeholder="Alt text (EN)" {...form.register(`gallery.${i}.altEn`)} />
                    </div>
                    <div className="flex gap-1 sm:flex-col">
                      <AButton tone="ghost" className="min-h-8 px-2" onClick={() => i > 0 && gallery.move(i, i - 1)} disabled={i === 0} aria-label="Monter">
                        <ArrowUp className="size-4" />
                      </AButton>
                      <AButton tone="ghost" className="min-h-8 px-2" onClick={() => i < gallery.fields.length - 1 && gallery.move(i, i + 1)} disabled={i === gallery.fields.length - 1} aria-label="Descendre">
                        <ArrowDown className="size-4" />
                      </AButton>
                      <AButton tone="ghost" className="min-h-8 px-2 text-red" onClick={() => gallery.remove(i)} aria-label="Retirer de la galerie">
                        <X className="size-4" />
                      </AButton>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Aucune image dans la galerie.</p>
            )}
            <MediaPicker
              open={picker}
              multiple
              onClose={() => setPicker(false)}
              onSelect={(items) => gallery.append(items.map((m) => ({ url: m.url, mediaId: m.id, altFr: m.altFr ?? "", altEn: m.altEn ?? "" })))}
            />
          </Panel>

          <Panel title="Informations du projet">
            <div className="grid gap-5 md:grid-cols-2">
              {k.text("clientName", "Client", { hint: "Optionnel, avec l’accord du client." })}
              {k.text("completedAt", "Date de réalisation", { type: "date" })}
              {k.text("websiteUrl", "Site en ligne", { type: "url", placeholder: "https://…" })}
              {k.text("githubUrl", "Dépôt GitHub", { type: "url", placeholder: "https://github.com/…" })}
              {k.text("videoUrl", "Vidéo", { type: "url", placeholder: "https://…", hint: "URL d’une vidéo Cloudinary (.mp4/.webm) ou YouTube/Vimeo." })}
              <Controller
                control={form.control}
                name="technologies"
                render={({ field }) => (
                  <AField label="Technologies" htmlFor="technologies" hint="Séparées par des virgules. Les nouvelles technologies sont créées automatiquement.">
                    <AInput
                      id="technologies"
                      list="tech-list"
                      defaultValue={(field.value ?? []).join(", ")}
                      onBlur={(e) => {
                        field.onChange(
                          Array.from(new Set(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))).slice(0, 30),
                        );
                        field.onBlur();
                      }}
                    />
                    <datalist id="tech-list">
                      {technologies.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </AField>
                )}
              />
            </div>
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Publication">
            <div className="grid gap-4">
              {id && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Statut actuel</span>
                  <StatusBadge value={status} />
                </div>
              )}
              {k.select("status", "Statut à l’enregistrement", STATUS_OPTIONS)}
              {k.text("sortOrder", "Ordre d’affichage", { type: "number", hint: "Plus petit = affiché en premier." })}
              {k.check("featured", "Mettre en avant sur la page d’accueil")}
              {id && (
                <AButton
                  tone="outline"
                  loading={toggling}
                  onClick={() =>
                    startToggle(async () => {
                      const res = await setProjectStatus(id, status === "published" ? "draft" : "published");
                      if (res.ok) {
                        toast.success(res.message ?? "Statut mis à jour.");
                        router.refresh();
                      } else toast.error(res.error);
                    })
                  }
                >
                  {status === "published" ? "Repasser en brouillon" : "Publier maintenant"}
                </AButton>
              )}
              {publicHref && status === "published" && (
                <Link href={publicHref} target="_blank" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-red">
                  Voir sur le site <ExternalLink className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
          </Panel>
          <Panel title="Classement">
            <div className="grid gap-4">
              {k.select("categoryId", "Catégorie", categories.map((c) => ({ value: c.id, label: c.name })), { empty: "— Aucune —", nullable: true })}
              {k.select("serviceId", "Service lié", services.map((s) => ({ value: s.id, label: s.name })), { empty: "— Aucun —", nullable: true })}
            </div>
          </Panel>
          <Panel title="Image principale">{k.image("coverImage", "Couverture", "Format paysage conseillé (1600×1000 px).")}</Panel>
        </aside>
      </div>
      <FormActions pending={pending}>
        <Link href="/admin/projets" className="mr-auto text-sm text-muted hover:text-ink">Retour à la liste</Link>
      </FormActions>
    </form>
  );
}
