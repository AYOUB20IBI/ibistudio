import type { Metadata } from "next";
import { listTestimonialsAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteTestimonial } from "@/server/actions/admin/content";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "Témoignages" };

export default async function TestimonialsAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["status"]);
  const { rows, total } = await listTestimonialsAdmin(q);
  return (
    <>
      <PageHeader title="Témoignages" description="Uniquement des retours clients réels. La section est masquée sur le site tant qu’aucun témoignage n’est publié." />
      <ListToolbar
        createHref="/admin/temoignages/nouveau"
        createLabel="Nouveau témoignage"
        filters={[{ name: "status", label: "Statut", options: [{ value: "published", label: "Publiés" }, { value: "draft", label: "Brouillons" }] }]}
      />
      <DataTable
        rows={rows.map((r) => ({ ...r, href: `/admin/temoignages/${r.id}` }))}
        columns={[
          { key: "authorName", header: "Auteur", kind: "strong" },
          { key: "company", header: "Entreprise", kind: "muted" },
          { key: "status", header: "Statut", kind: "status" },
          { key: "sortOrder", header: "Ordre", kind: "mono" },
          { key: "updatedAt", header: "Modifié", kind: "datetime" },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        deleteAction={deleteTestimonial}
        deleteLabel="ce témoignage"
        emptyTitle="Aucun témoignage"
      />
    </>
  );
}
