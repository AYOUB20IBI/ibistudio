import type { Metadata } from "next";
import { listCategoriesAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteCategory } from "@/server/actions/admin/catalog";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "Catégories" };

export default async function CategoriesAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams);
  const { rows, total } = await listCategoriesAdmin(q);
  return (
    <>
      <PageHeader title="Catégories" description="Catégories de projets (filtres du portfolio). Une catégorie utilisée par des projets ne peut pas être supprimée." />
      <ListToolbar createHref="/admin/categories/nouveau" createLabel="Nouvelle catégorie" />
      <DataTable
        rows={rows.map((r) => ({ ...r, href: `/admin/categories/${r.id}` }))}
        columns={[
          { key: "name", header: "Nom (FR)", kind: "strong", sortable: true },
          { key: "nameEn", header: "Nom (EN)", kind: "muted" },
          { key: "key", header: "Clé", kind: "mono" },
          { key: "projects", header: "Projets", kind: "mono" },
          { key: "sortOrder", header: "Ordre", kind: "mono", sortable: true },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        sort={q.sort}
        dir={q.dir}
        deleteAction={deleteCategory}
        deleteLabel="cette catégorie"
        emptyTitle="Aucune catégorie"
      />
    </>
  );
}
