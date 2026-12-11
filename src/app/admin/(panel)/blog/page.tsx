import type { Metadata } from "next";
import { listPostsAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deletePost } from "@/server/actions/admin/content";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["status"]);
  const { rows, total } = await listPostsAdmin(q);
  return (
    <>
      <PageHeader title="Blog" description="Articles du journal, rédigés en français et en anglais." />
      <ListToolbar
        createHref="/admin/blog/nouveau"
        createLabel="Nouvel article"
        filters={[{ name: "status", label: "Statut", options: [{ value: "published", label: "Publiés" }, { value: "draft", label: "Brouillons" }] }]}
      />
      <DataTable
        rows={rows.map((r) => ({ ...r, title: r.title ?? "(sans titre)", href: `/admin/blog/${r.id}` }))}
        columns={[
          { key: "title", header: "Titre", kind: "strong", sortable: true },
          { key: "cover", header: "Image", kind: "image" },
          { key: "status", header: "Statut", kind: "status", sortable: true },
          { key: "publishedAt", header: "Publication", kind: "date", sortable: true },
          { key: "updatedAt", header: "Modifié", kind: "datetime", sortable: true },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        sort={q.sort}
        dir={q.dir}
        deleteAction={deletePost}
        deleteLabel="cet article"
        emptyTitle="Aucun article"
      />
    </>
  );
}
