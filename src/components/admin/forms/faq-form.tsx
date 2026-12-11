"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { faqSchema } from "@/lib/validation/admin";
import { saveFaq } from "@/server/actions/admin/content";
import { LocaleTabs, Panel } from "../ui";
import { FormActions, formKit, localeErrors, STATUS_OPTIONS, useSave } from "../form-kit";

type In = z.input<typeof faqSchema>;

export function FaqForm({ id, defaults }: { id: string | null; defaults: In }) {
  const form = useForm<In, unknown, z.output<typeof faqSchema>>({ resolver: zodResolver(faqSchema), defaultValues: defaults });
  const k = formKit(form);
  const { onSubmit, pending } = useSave(form, { id, base: "/admin/faq", save: saveFaq });
  return (
    <form onSubmit={onSubmit} noValidate className="max-w-4xl space-y-6">
      <Panel title="Question et réponse">
        <LocaleTabs errors={localeErrors(form.formState.errors)}>
          {(l) => (
            <div className="grid gap-5">
              {k.text(`translations.${l}.question`, "Question")}
              {k.text(`translations.${l}.answer`, "Réponse", { textarea: true, rows: 6 })}
            </div>
          )}
        </LocaleTabs>
      </Panel>
      <Panel title="Publication">
        <div className="grid gap-5 md:grid-cols-2">
          {k.select("status", "Statut", STATUS_OPTIONS)}
          {k.text("sortOrder", "Ordre", { type: "number" })}
        </div>
      </Panel>
      <FormActions pending={pending}>
        <Link href="/admin/faq" className="mr-auto text-sm text-muted hover:text-ink">Retour à la liste</Link>
      </FormActions>
    </form>
  );
}
