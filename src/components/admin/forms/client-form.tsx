"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { clientSchema } from "@/lib/validation/admin";
import { saveClient } from "@/server/actions/admin/crm";
import { Panel } from "../ui";
import { FormActions, formKit, useSave } from "../form-kit";

type In = z.input<typeof clientSchema>;

export function ClientForm({ id, defaults }: { id: string | null; defaults: In }) {
  const form = useForm<In, unknown, z.output<typeof clientSchema>>({ resolver: zodResolver(clientSchema), defaultValues: defaults });
  const k = formKit(form);
  const { onSubmit, pending } = useSave(form, { id, base: "/admin/clients", save: saveClient });
  return (
    <form onSubmit={onSubmit} noValidate>
      <Panel title="Fiche client">
        <div className="grid gap-5 md:grid-cols-2">
          {k.text("name", "Nom complet")}
          {k.text("company", "Entreprise")}
          {k.text("email", "E-mail", { type: "email" })}
          {k.text("phone", "Téléphone", { type: "tel" })}
          {k.text("country", "Pays")}
          {k.text("website", "Site web", { type: "url", placeholder: "https://…" })}
          {k.text("notes", "Notes internes", { textarea: true, rows: 5, className: "md:col-span-2" })}
        </div>
      </Panel>
      <FormActions pending={pending}>
        <Link href="/admin/clients" className="mr-auto text-sm text-muted hover:text-ink">Retour à la liste</Link>
      </FormActions>
    </form>
  );
}
