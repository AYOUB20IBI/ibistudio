import type { Metadata } from "next";
import { listFaqsAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteFaq } from "@/server/actions/admin/content";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["status"]);
  const { rows, total } = await listFaqsAdmin(q);
  return (
    <>
      <PageHeader title="FAQ" description="Questions fréquentes affichées sur la page d’accueil (données structurées FAQPage incluses)." />
      <ListToolbar
        createHref="/admin/faq/nouveau"
        createLabel="Nouvelle question"
        filters={[{ name: "status", label: "Statut", options: [{ value: "published", label: "Publiées" }, { value: "draft", label: "Brouillons" }] }]}
      />
      <DataTable
        rows={rows.map((r) => ({ ...r, question: r.question ?? "(sans titre)", href: `/admin/faq/${r.id}` }))}
        columns={[
          { key: "question", header: "Question (FR)", kind: "strong" },
          { key: "status", header: "Statut", kind: "status" },
          { key: "sortOrder", header: "Ordre", kind: "mono" },
          { key: "updatedAt", header: "Modifiée", kind: "datetime" },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        deleteAction={deleteFaq}
        deleteLabel="cette question"
        emptyTitle="Aucune question"
      />
    </>
  );
}
