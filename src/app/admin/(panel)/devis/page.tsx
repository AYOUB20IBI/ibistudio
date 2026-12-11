import type { Metadata } from "next";
import { listQuotesAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteQuote } from "@/server/actions/admin/crm";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";
import { budgetLabel } from "@/lib/budget";

export const metadata: Metadata = { title: "Demandes de devis" };

const STATUS_OPTIONS = [
  { value: "new", label: "Nouveaux" },
  { value: "in_review", label: "En étude" },
  { value: "contacted", label: "Contactés" },
  { value: "accepted", label: "Acceptés" },
  { value: "rejected", label: "Refusés" },
  { value: "archived", label: "Archivés" },
];

export default async function QuotesAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["status"]);
  const { rows, total } = await listQuotesAdmin(q);
  return (
    <>
      <PageHeader title="Demandes de devis" description="Demandes reçues via le formulaire public. Aucune donnée n’est perdue si l’envoi d’e-mail échoue." />
      <ListToolbar placeholder="Référence, nom, e-mail, entreprise…" filters={[{ name: "status", label: "Statut", options: STATUS_OPTIONS }]} />
      <DataTable
        rows={rows.map((r) => ({ ...r, budget: budgetLabel(r.budget, r.currency), href: `/admin/devis/${r.id}` }))}
        columns={[
          { key: "reference", header: "Référence", kind: "mono", sortable: true },
          { key: "projectName", header: "Projet", kind: "strong" },
          { key: "fullName", header: "Client", sortable: true },
          { key: "country", header: "Pays", kind: "muted" },
          { key: "budget", header: "Budget", kind: "muted" },
          { key: "status", header: "Statut", kind: "status", sortable: true },
          { key: "createdAt", header: "Reçue", kind: "datetime", sortable: true },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        sort={q.sort}
        dir={q.dir}
        deleteAction={deleteQuote}
        deleteLabel="cette demande"
        emptyTitle="Aucune demande"
      />
    </>
  );
}
