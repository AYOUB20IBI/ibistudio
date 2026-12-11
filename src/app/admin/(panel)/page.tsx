import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDashboardStats } from "@/server/data/admin/queries";
import { PageHeader } from "@/components/admin/page-header";
import { QuotesChart } from "@/components/admin/quotes-chart";
import { ALink, Panel, StatusBadge } from "@/components/admin/ui";
import { activityLabel } from "@/components/admin/labels";

export const metadata: Metadata = { title: "Tableau de bord" };

const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Casablanca" });
const monthFmt = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

function lastSixMonths(rows: { month: string; total: number }[]) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    return { label: monthFmt.format(d), total: rows.find((r) => r.month === key)?.total ?? 0 };
  });
}

export default async function DashboardPage() {
  const s = await getDashboardStats();
  const cards = [
    { label: "Projets publiés", value: s.projects.published, href: "/admin/projets?status=published" },
    { label: "Brouillons", value: s.projects.drafts, href: "/admin/projets?status=draft" },
    { label: "Nouvelles demandes", value: s.quotes.fresh, href: "/admin/devis?status=new", accent: true },
    { label: "Demandes en cours", value: s.quotes.pending, href: "/admin/devis" },
    { label: "Messages non lus", value: s.messages.unread, href: "/admin/messages?status=unread", accent: s.messages.unread > 0 },
    { label: "Demandes au total", value: s.quotes.total, href: "/admin/devis" },
  ];

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="Vue d’ensemble de l’activité du studio."
        actions={
          <>
            <ALink href="/admin/projets/nouveau" tone="primary">Nouveau projet</ALink>
            <ALink href="/" tone="outline" target="_blank">Voir le site <ArrowUpRight className="size-4" aria-hidden /></ALink>
          </>
        }
      />
      <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="group flex h-full flex-col justify-between gap-6 bg-paper p-5 hover:bg-mist/50">
              <span className="font-mono text-[0.7rem] uppercase tracking-wider text-muted">{c.label}</span>
              <span className={`font-display text-4xl font-semibold tracking-[-0.04em] ${c.accent && c.value > 0 ? "text-red" : ""}`}>{c.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Demandes de devis" description="Six derniers mois">
          <QuotesChart data={lastSixMonths(s.monthly)} />
        </Panel>
        <Panel title="Activité récente" actions={<Link href="/admin/activite" className="text-sm text-muted hover:text-red">Tout voir</Link>}>
          {s.recentActivity.length ? (
            <ul className="divide-y divide-line">
              {s.recentActivity.map((a) => (
                <li key={a.id} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
                  <span>
                    {activityLabel(a.action)}
                    {a.userName && <span className="text-muted"> · {a.userName}</span>}
                  </span>
                  <time className="shrink-0 font-mono text-xs text-muted" dateTime={a.createdAt.toISOString()}>{fmt.format(a.createdAt)}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Aucune activité enregistrée.</p>
          )}
        </Panel>
      </div>

      <Panel className="mt-6" title="Dernières demandes" actions={<Link href="/admin/devis" className="text-sm text-muted hover:text-red">Toutes les demandes</Link>}>
        {s.recentQuotes.length ? (
          <div className="-m-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-line bg-mist/60 font-mono text-[0.7rem] uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-normal">Référence</th>
                  <th scope="col" className="px-5 py-3 font-normal">Projet</th>
                  <th scope="col" className="px-5 py-3 font-normal">Client</th>
                  <th scope="col" className="px-5 py-3 font-normal">Statut</th>
                  <th scope="col" className="px-5 py-3 font-normal">Date</th>
                </tr>
              </thead>
              <tbody>
                {s.recentQuotes.map((q) => (
                  <tr key={q.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 font-mono text-xs"><Link href={`/admin/devis/${q.id}`} className="hover:text-red">{q.reference}</Link></td>
                    <td className="px-5 py-3">{q.projectName}</td>
                    <td className="px-5 py-3 text-muted">{q.fullName}</td>
                    <td className="px-5 py-3"><StatusBadge value={q.status} /></td>
                    <td className="px-5 py-3 font-mono text-xs text-muted">{fmt.format(q.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">Aucune demande pour le moment.</p>
        )}
      </Panel>
    </>
  );
}
