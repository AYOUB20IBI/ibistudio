import type { Metadata } from "next";
import { listClientsAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteClient } from "@/server/actions/admin/crm";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams);
  const { rows, total } = await listClientsAdmin(q);
  return (
    <>
      <PageHeader title="Clients" description="Fiches clients, créées automatiquement à partir des demandes de devis ou manuellement." />
      <ListToolbar placeholder="Nom, entreprise, e-mail, pays…" createHref="/admin/clients/nouveau" createLabel="Nouveau client" />
      <DataTable
        rows={rows.map((r) => ({ ...r, href: `/admin/clients/${r.id}` }))}
        columns={[
          { key: "name", header: "Nom", kind: "strong", sortable: true },
          { key: "company", header: "Entreprise", sortable: true },
          { key: "email", header: "E-mail", kind: "muted" },
          { key: "country", header: "Pays", kind: "muted" },
          { key: "quotes", header: "Devis", kind: "mono" },
          { key: "createdAt", header: "Créé", kind: "date", sortable: true },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        sort={q.sort}
        dir={q.dir}
        deleteAction={deleteClient}
        deleteLabel="ce client (ses demandes de devis sont conservées)"
        emptyTitle="Aucun client"
      />
    </>
  );
}
