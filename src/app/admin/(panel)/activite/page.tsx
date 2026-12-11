import type { Metadata } from "next";
import { listActivityAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable, ListToolbar } from "@/components/admin/data-table";
import { activityLabel, RESOURCE_LABELS } from "@/components/admin/labels";

export const metadata: Metadata = { title: "Journal d’activité" };

function describe(metadata: unknown) {
  if (!metadata || typeof metadata !== "object") return "";
  return Object.entries(metadata as Record<string, unknown>)
    .filter(([, v]) => v !== null && v !== undefined && typeof v !== "object")
    .map(([k, v]) => `${k}: ${String(v)}`)
    .join(" · ")
    .slice(0, 160);
}

export default async function ActivityAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["resource"]);
  const { rows, total } = await listActivityAdmin(q);
  return (
    <>
      <PageHeader title="Journal d’activité" description="Historique des actions sensibles. Aucun mot de passe, jeton ou secret n’y est enregistré." />
      <ListToolbar
        placeholder="Action ou utilisateur…"
        filters={[{ name: "resource", label: "Ressource", options: Object.entries(RESOURCE_LABELS).map(([value, label]) => ({ value, label })) }]}
      />
      <DataTable
        rows={rows.map((r) => ({
          id: String(r.id),
          action: activityLabel(r.action),
          resource: RESOURCE_LABELS[r.resourceType ?? ""] ?? r.resourceType,
          details: describe(r.metadata),
          userName: r.userName,
          createdAt: r.createdAt,
        }))}
        columns={[
          { key: "action", header: "Action", kind: "strong" },
          { key: "resource", header: "Ressource", kind: "muted" },
          { key: "details", header: "Détails", kind: "muted", className: "max-w-sm truncate" },
          { key: "userName", header: "Utilisateur" },
          { key: "createdAt", header: "Date", kind: "datetime" },
        ]}
        total={total}
        page={q.page}
        pageSize={q.pageSize}
        emptyTitle="Aucune activité"
      />
    </>
  );
}
