import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClientForEdit } from "@/server/data/admin/queries";
import { resolveEditId } from "@/server/data/admin/list";
import { deleteClient } from "@/server/actions/admin/crm";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction, Panel, StatusBadge } from "@/components/admin/ui";
import { ClientForm } from "@/components/admin/forms/client-form";

export const metadata: Metadata = { title: "Client" };

const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Casablanca" });

export default async function ClientEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = await resolveEditId(params);
  if (id === false) notFound();
  const c = id ? await getClientForEdit(id) : null;
  if (id && !c) notFound();
  return (
    <>
      <PageHeader
        title={c ? c.name : "Nouveau client"}
        description={c?.company ?? undefined}
        back={{ href: "/admin/clients", label: "Clients" }}
        actions={c && <ConfirmAction action={deleteClient.bind(null, c.id)} redirectTo="/admin/clients" description="Supprimer ce client ? Ses demandes de devis sont conservées." />}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
        <ClientForm
          id={id}
          defaults={{
            name: c?.name ?? "",
            company: c?.company ?? "",
            email: c?.email ?? "",
            phone: c?.phone ?? "",
            country: c?.country ?? "",
            website: c?.website ?? "",
            notes: c?.notes ?? "",
          }}
        />
        {c && (
          <Panel title="Demandes de devis" className="self-start">
            {c.quotes.length ? (
              <ul className="divide-y divide-line">
                {c.quotes.map((q) => (
                  <li key={q.id} className="py-3">
                    <Link href={`/admin/devis/${q.id}`} className="flex items-center justify-between gap-3 hover:text-red">
                      <span>
                        <span className="block font-mono text-xs">{q.reference}</span>
                        <span className="text-sm">{q.projectName}</span>
                      </span>
                      <span className="flex flex-col items-end gap-1">
                        <StatusBadge value={q.status} />
                        <span className="text-xs text-muted">{fmt.format(q.createdAt)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Aucune demande liée.</p>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}
