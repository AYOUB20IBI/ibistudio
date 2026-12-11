import type { Metadata } from "next";
import { listProjectsAdmin, getCatalogOptions } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteProject } from "@/server/actions/admin/projects";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "Projets" };

export default async function ProjectsAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["status", "category"]);
  const [{ rows, total }, options] = await Promise.all([listProjectsAdmin(q), getCatalogOptions()]);
  return (
    <>
      <PageHeader title="Projets" description="Réalisations affichées sur le site public. Seuls les projets publiés sont visibles." />
      <ListToolbar
        createHref="/admin/projets/nouveau"
        createLabel="Nouveau projet"
        filters={[
          { name: "status", label: "Statut", options: [{ value: "published", label: "Publiés" }, { value: "draft", label: "Brouillons" }] },
          { name: "category", label: "Catégorie", options: options.categories.map((c) => ({ value: c.id, label: c.name })) },
        ]}
      />
      <DataTable
        rows={rows.map((r) => ({ ...r, title: r.title ?? "(sans titre)", href: `/admin/projets/${r.id}` }))}
        columns={[
          { key: "title", header: "Titre", kind: "strong", sortable: true },
          { key: "cover", header: "Image", kind: "image" },
          { key: "category", header: "Catégorie", kind: "muted" },
          { key: "status", header: "Statut", kind: "status", sortable: true },
          { key: "featured", header: "À la une", kind: "bool" },
          { key: "sortOrder", header: "Ordre", kind: "mono", sortable: true },
          { key: "updatedAt", header: "Modifié", kind: "datetime", sortable: true },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        sort={q.sort}
        dir={q.dir}
        deleteAction={deleteProject}
        deleteLabel="ce projet"
        emptyTitle="Aucun projet"
      />
    </>
  );
}
