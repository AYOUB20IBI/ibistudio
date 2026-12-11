import type { Metadata } from "next";
import { listMediaAdmin } from "@/server/data/admin/queries";
import { parseListQuery, type SearchParams } from "@/server/data/admin/list";
import { PageHeader } from "@/components/admin/page-header";
import { ListToolbar, Pager } from "@/components/admin/data-table";
import { MediaLibrary } from "@/components/admin/media";

export const metadata: Metadata = { title: "Médiathèque" };

export default async function MediaAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await parseListQuery(searchParams, ["kind"]);
  const { rows, total, pageSize } = await listMediaAdmin(q);
  return (
    <>
      <PageHeader
        title="Médiathèque"
        description="Fichiers hébergés sur Cloudinary (envoi direct et signé depuis le navigateur). Un média utilisé par un contenu publié ne peut pas être supprimé."
      />
      <ListToolbar
        placeholder="Nom de fichier, texte alternatif…"
        filters={[{ name: "kind", label: "Type", options: [{ value: "image", label: "Images" }, { value: "video", label: "Vidéos" }, { value: "document", label: "Documents" }] }]}
      />
      <MediaLibrary rows={rows} />
      <Pager page={q.page} total={total} pageSize={pageSize} />
    </>
  );
}
