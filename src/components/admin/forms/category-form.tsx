"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { categorySchema } from "@/lib/validation/admin";
import { saveCategory } from "@/server/actions/admin/catalog";
import { LocaleTabs, Panel } from "../ui";
import { FormActions, formKit, localeErrors, SlugFromTitle, useSave } from "../form-kit";

type In = z.input<typeof categorySchema>;

export function CategoryForm({ id, defaults }: { id: string | null; defaults: In }) {
  const form = useForm<In, unknown, z.output<typeof categorySchema>>({ resolver: zodResolver(categorySchema), defaultValues: defaults });
  const k = formKit(form);
  const { onSubmit, pending } = useSave(form, { id, base: "/admin/categories", save: saveCategory });
  return (
    <form onSubmit={onSubmit} noValidate className="max-w-3xl space-y-6">
      <Panel title="Identifiant">
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("key", "Clé interne", { mono: true, hint: "Ex. site-web, logo. Les clés logo, identite-visuelle, design-graphique et impression-numerique alimentent la page Logos & Branding." })}
          {k.text("sortOrder", "Ordre", { type: "number" })}
        </div>
      </Panel>
      <Panel title="Traductions">
        <LocaleTabs errors={localeErrors(form.formState.errors)}>
          {(l) => (
            <div className="grid gap-5 md:grid-cols-2">
              {k.text(`translations.${l}.name`, "Nom")}
              <div className="flex flex-col gap-1.5">
                {k.text(`translations.${l}.slug`, "Slug", { mono: true })}
                <SlugFromTitle form={form} from={`translations.${l}.name`} to={`translations.${l}.slug`} />
              </div>
            </div>
          )}
        </LocaleTabs>
      </Panel>
      <FormActions pending={pending}>
        <Link href="/admin/categories" className="mr-auto text-sm text-muted hover:text-ink">Retour à la liste</Link>
      </FormActions>
    </form>
  );
}
