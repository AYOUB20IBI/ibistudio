import type { Metadata } from "next";
import { listServicesAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteService } from "@/server/actions/admin/catalog";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["status"]);
  const { rows, total } = await listServicesAdmin(q);
  return (
    <>
      <PageHeader title="Services" description="Offres présentées sur la page d’accueil, la page Services et le formulaire de devis." />
      <ListToolbar
        createHref="/admin/services/nouveau"
        createLabel="Nouveau service"
        filters={[{ name: "status", label: "Statut", options: [{ value: "published", label: "Publiés" }, { value: "draft", label: "Brouillons" }] }]}
      />
      <DataTable
        rows={rows.map((r) => ({ ...r, href: `/admin/services/${r.id}` }))}
        columns={[
          { key: "title", header: "Titre", kind: "strong", sortable: true },
          { key: "key", header: "Clé", kind: "mono" },
          { key: "status", header: "Statut", kind: "status", sortable: true },
          { key: "sortOrder", header: "Ordre", kind: "mono", sortable: true },
          { key: "updatedAt", header: "Modifié", kind: "datetime", sortable: true },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        sort={q.sort}
        dir={q.dir}
        deleteAction={deleteService}
        deleteLabel="ce service"
        emptyTitle="Aucun service"
      />
    </>
  );
}
