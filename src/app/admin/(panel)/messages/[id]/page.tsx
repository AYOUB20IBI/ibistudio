import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail } from "lucide-react";
import { getMessage } from "@/server/data/admin/queries";
import { isUuid } from "@/server/data/admin/list";
import { deleteMessage } from "@/server/actions/admin/crm";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction, Panel, StatusBadge } from "@/components/admin/ui";
import { abtn } from "@/components/admin/button-styles";
import { MarkAsRead, MessageStatusButtons } from "@/components/admin/crm";

export const metadata: Metadata = { title: "Message" };

const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Casablanca" });

export default async function MessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const m = await getMessage(id);
  if (!m) notFound();
  return (
    <>
      <MarkAsRead id={m.id} unread={m.status === "unread"} />
      <PageHeader
        title={m.subject}
        description={`${m.fullName} · ${fmt.format(m.createdAt)}`}
        back={{ href: "/admin/messages", label: "Messages" }}
        actions={
          <>
            <StatusBadge value={m.status} />
            <ConfirmAction action={deleteMessage.bind(null, m.id)} redirectTo="/admin/messages" />
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Panel title="Message">
          <p className="whitespace-pre-line break-words leading-relaxed">{m.message}</p>
        </Panel>
        <aside className="space-y-6">
          <Panel title="Expéditeur">
            <p className="font-medium">{m.fullName}</p>
            <p className="break-all text-sm text-muted">{m.email}</p>
            <p className="mt-2 text-xs text-muted">Langue : {m.locale === "fr" ? "Français" : "Anglais"}</p>
            <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className={abtn("dark", "mt-4")}>
              <Mail className="size-4" aria-hidden /> Répondre
            </a>
          </Panel>
          <Panel title="Statut">
            <MessageStatusButtons id={m.id} status={m.status} />
          </Panel>
        </aside>
      </div>
    </>
  );
}
