"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { testimonialSchema } from "@/lib/validation/admin";
import { saveTestimonial } from "@/server/actions/admin/content";
import { LocaleTabs, Panel } from "../ui";
import { FormActions, formKit, localeErrors, STATUS_OPTIONS, useSave } from "../form-kit";

type In = z.input<typeof testimonialSchema>;

export function TestimonialForm({ id, defaults, projects }: { id: string | null; defaults: In; projects: { id: string; name: string }[] }) {
  const form = useForm<In, unknown, z.output<typeof testimonialSchema>>({ resolver: zodResolver(testimonialSchema), defaultValues: defaults });
  const k = formKit(form);
  const { onSubmit, pending } = useSave(form, { id, base: "/admin/temoignages", save: saveTestimonial });
  return (
    <form onSubmit={onSubmit} noValidate>
      <p className="mb-6 border-l-2 border-red bg-paper px-4 py-3 text-sm text-graphite">
        Publiez uniquement des témoignages réels, avec l’accord écrit de leur auteur. Aucune note ni avis fictif n’est affiché ou balisé pour les moteurs de recherche.
      </p>
      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Panel title="Auteur">
            <div className="grid gap-5 md:grid-cols-2">
              {k.text("authorName", "Nom")}
              {k.text("company", "Entreprise")}
              {k.select("projectId", "Projet lié", projects.map((p) => ({ value: p.id, label: p.name })), { empty: "— Aucun —", nullable: true, className: "md:col-span-2" })}
            </div>
          </Panel>
          <Panel title="Témoignage">
            <LocaleTabs errors={localeErrors(form.formState.errors)}>
              {(l) => (
                <div className="grid gap-5">
                  {k.text(`translations.${l}.authorRole`, "Fonction")}
                  {k.text(`translations.${l}.content`, "Texte", { textarea: true, rows: 6 })}
                </div>
              )}
            </LocaleTabs>
          </Panel>
        </div>
        <aside className="space-y-6">
          <Panel title="Publication">
            <div className="grid gap-4">
              {k.select("status", "Statut", STATUS_OPTIONS)}
              {k.text("sortOrder", "Ordre", { type: "number" })}
            </div>
          </Panel>
          <Panel title="Photo">{k.image("avatarUrl", "Portrait (optionnel)")}</Panel>
        </aside>
      </div>
      <FormActions pending={pending}>
        <Link href="/admin/temoignages" className="mr-auto text-sm text-muted hover:text-ink">Retour à la liste</Link>
      </FormActions>
    </form>
  );
}
