"use client";

import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { SITE_NAME } from "@/config/site";
import { titleSuffix } from "@/lib/seo-rules";
import { serviceSchema } from "@/lib/validation/admin";
import { saveService } from "@/server/actions/admin/catalog";
import { SERVICE_ICON_NAMES, ServiceIcon } from "@/components/public/service-icon";
import { SearchPreview } from "../seo/search-preview";
import { LocaleTabs, Panel } from "../ui";
import { FormActions, formKit, localeErrors, SlugFromTitle, STATUS_OPTIONS, useSave } from "../form-kit";

type In = z.input<typeof serviceSchema>;

export function ServiceForm({ id, defaults }: { id: string | null; defaults: In }) {
  const form = useForm<In, unknown, z.output<typeof serviceSchema>>({ resolver: zodResolver(serviceSchema), defaultValues: defaults });
  const k = formKit(form);
  const { onSubmit, pending } = useSave(form, { id, base: "/admin/services", save: saveService });
  const icon = useWatch({ control: form.control, name: "icon" });
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <Panel title="Contenu">
          <LocaleTabs errors={localeErrors(form.formState.errors)}>
            {(l) => (
              <div className="grid gap-5">
                {k.text(`translations.${l}.title`, "Titre")}
                <div className="flex flex-col gap-1.5">
                  {k.text(`translations.${l}.slug`, "Slug (URL)", { mono: true })}
                  <SlugFromTitle form={form} from={`translations.${l}.title`} to={`translations.${l}.slug`} />
                </div>
                {k.text(`translations.${l}.shortDescription`, "Description courte", { textarea: true, rows: 3 })}
                {k.text(`translations.${l}.description`, "Description détaillée", { textarea: true, rows: 10, hint: "Markdown simple accepté." })}
                {k.text(`translations.${l}.features`, "Points clés", { textarea: true, rows: 6, hint: "Un point par ligne." })}
                <div className="grid gap-5 md:grid-cols-2">
                  {k.text(`translations.${l}.seoTitle`, "Titre SEO")}
                  {k.text(`translations.${l}.seoDescription`, "Description SEO")}
                </div>
                <SearchPreview control={form.control} title={[`translations.${l}.seoTitle`, `translations.${l}.title`]} description={[`translations.${l}.seoDescription`, `translations.${l}.shortDescription`]} suffix={titleSuffix(SITE_NAME)} path="/services/…" />
              </div>
            )}
          </LocaleTabs>
        </Panel>
        <aside className="space-y-6">
          <Panel title="Publication">
            <div className="grid gap-4">
              {k.select("status", "Statut", STATUS_OPTIONS)}
              {k.text("sortOrder", "Ordre", { type: "number" })}
              {k.text("key", "Clé interne", { mono: true })}
            </div>
          </Panel>
          <Panel title="Icône">
            <div className="flex items-end gap-3">
              <span className="inline-flex size-12 shrink-0 items-center justify-center bg-ink text-paper">
                <ServiceIcon name={icon} className="size-6" />
              </span>
              {k.select("icon", "Icône", SERVICE_ICON_NAMES.map((n) => ({ value: n, label: n })), { className: "flex-1" })}
            </div>
          </Panel>
        </aside>
      </div>
      <FormActions pending={pending}>
        <Link href="/admin/services" className="mr-auto text-sm text-muted hover:text-ink">Retour à la liste</Link>
      </FormActions>
    </form>
  );
}
