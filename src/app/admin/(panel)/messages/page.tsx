import type { Metadata } from "next";
import { listMessagesAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { deleteMessage } from "@/server/actions/admin/crm";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["status"]);
  const { rows, total } = await listMessagesAdmin(q);
  return (
    <>
      <PageHeader title="Messages" description="Messages envoyés via le formulaire de contact." />
      <ListToolbar
        placeholder="Nom, e-mail, sujet…"
        filters={[{ name: "status", label: "Statut", options: [{ value: "unread", label: "Non lus" }, { value: "read", label: "Lus" }, { value: "archived", label: "Archivés" }] }]}
      />
      <DataTable
        rows={rows.map((r) => ({ ...r, href: `/admin/messages/${r.id}` }))}
        columns={[
          { key: "subject", header: "Sujet", kind: "strong", sortable: true },
          { key: "fullName", header: "Nom", sortable: true },
          { key: "email", header: "E-mail", kind: "muted" },
          { key: "status", header: "Statut", kind: "status" },
          { key: "createdAt", header: "Reçu", kind: "datetime", sortable: true },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        sort={q.sort}
        dir={q.dir}
        deleteAction={deleteMessage}
        deleteLabel="ce message"
        emptyTitle="Aucun message"
      />
    </>
  );
}
