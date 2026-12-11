import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { getQuoteDetail } from "@/server/data/admin/queries";
import { isUuid } from "@/server/data/admin/list";
import { deleteQuote } from "@/server/actions/admin/crm";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction, Panel, StatusBadge } from "@/components/admin/ui";
import { abtn } from "@/components/admin/button-styles";
import { QuoteNoteForm, QuoteStatusControl } from "@/components/admin/crm";
import { budgetLabel } from "@/lib/budget";
import { CONTACT_LABELS, TIMELINE_LABELS } from "@/components/admin/labels";
import { safeExternalUrl, whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Demande de devis" };

const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Casablanca" });

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-line py-3 last:border-0 sm:grid-cols-[12rem_1fr]">
      <dt className="font-mono text-[0.7rem] uppercase tracking-wider text-muted">{label}</dt>
      <dd className="whitespace-pre-line break-words text-sm">{children || <span className="text-muted">—</span>}</dd>
    </div>
  );
}

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const q = await getQuoteDetail(id);
  if (!q) notFound();
  const site = q.existingUrl ? safeExternalUrl(q.existingUrl) : null;
  const wa = q.phone ? whatsappLink(q.phone) : null;

  return (
    <>
      <PageHeader
        title={q.projectName}
        description={`${q.reference} · reçue le ${fmt.format(q.createdAt)}`}
        back={{ href: "/admin/devis", label: "Demandes de devis" }}
        actions={
          <>
            <StatusBadge value={q.status} />
            <ConfirmAction action={deleteQuote.bind(null, q.id)} redirectTo="/admin/devis" description="Supprimer définitivement cette demande et ses notes ?" />
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <Panel title="Projet">
            <dl>
              <Row label="Services">{q.services.map((s) => s.serviceTitle).join(", ")}</Row>
              <Row label="Description">{q.description}</Row>
              <Row label="Site existant">
                {site ? (
                  <a href={site} target="_blank" rel="noopener noreferrer nofollow" className="text-red underline underline-offset-2">{q.existingUrl}</a>
                ) : (
                  q.existingUrl
                )}
              </Row>
              <Row label="Fonctionnalités">{q.desiredFeatures}</Row>
              <Row label="Budget">{budgetLabel(q.budget, q.currency)}</Row>
              <Row label="Délai">{TIMELINE_LABELS[q.timeline] ?? q.timeline}</Row>
              <Row label="Langue">{q.locale === "fr" ? "Français" : "Anglais"}</Row>
            </dl>
          </Panel>
          <Panel title="Notes internes">
            <QuoteNoteForm id={q.id} />
            {q.notes.length > 0 && (
              <ul className="mt-6 space-y-3">
                {q.notes.map((n) => (
                  <li key={n.id} className="border-l-2 border-line pl-4">
                    <p className="whitespace-pre-line text-sm">{n.content}</p>
                    <p className="mt-1 text-xs text-muted">
                      {n.author?.name ?? "Utilisateur supprimé"} · {fmt.format(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
        <aside className="space-y-6">
          <Panel title="Suivi">
            <QuoteStatusControl id={q.id} status={q.status} />
            <dl className="mt-4 space-y-1 text-xs text-muted">
              <div>E-mail administrateur : {q.adminNotifiedAt ? `envoyé le ${fmt.format(q.adminNotifiedAt)}` : "non envoyé"}</div>
              <div>Confirmation client : {q.clientNotifiedAt ? `envoyée le ${fmt.format(q.clientNotifiedAt)}` : "non envoyée"}</div>
            </dl>
          </Panel>
          <Panel title="Contact">
            <dl>
              <Row label="Nom">{q.fullName}</Row>
              <Row label="Entreprise">{q.company}</Row>
              <Row label="E-mail">{q.email}</Row>
              <Row label="Téléphone">{q.phone}</Row>
              <Row label="Pays">{q.country}</Row>
              <Row label="Préférence">{CONTACT_LABELS[q.preferredContact]}</Row>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${q.email}?subject=${encodeURIComponent(`${q.reference} — ${q.projectName}`)}`} className={abtn("dark")}>
                <Mail className="size-4" aria-hidden /> Répondre
              </a>
              {q.phone && (
                <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className={abtn("outline")}>
                  <Phone className="size-4" aria-hidden /> Appeler
                </a>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className={abtn("outline")}>
                  <MessageCircle className="size-4" aria-hidden /> WhatsApp
                </a>
              )}
            </div>
            {q.client && (
              <Link href={`/admin/clients/${q.client.id}`} className="mt-4 inline-block text-sm text-muted hover:text-red">
                Voir la fiche client →
              </Link>
            )}
          </Panel>
        </aside>
      </div>
    </>
  );
}
