import type { Metadata } from "next";
import Link from "next/link";
import { Check, ExternalLink, X } from "lucide-react";
import { getSeoAudit, type SeoCheck } from "@/server/data/admin/seo";
import { ALink, Panel } from "@/components/admin/ui";
import { absoluteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Score SEO" };

const tone = (score: number) => (score >= 85 ? "text-[#166534]" : score >= 60 ? "text-[#854d0e]" : "text-red-text");
const bar = (score: number) => (score >= 85 ? "bg-[#166534]" : score >= 60 ? "bg-[#b7791f]" : "bg-red");
const verdict = (score: number) => (score >= 85 ? "Très bon" : score >= 60 ? "À améliorer" : "Insuffisant");

export default async function SeoScorePage() {
  const { score, areas, pages } = await getSeoAudit();
  const site = absoluteUrl("/");
  const tools = [
    { href: `https://search.google.com/test/rich-results?url=${encodeURIComponent(site)}`, label: "Tester les schémas" },
    { href: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(site)}`, label: "Tester la vitesse" },
    { href: "https://search.google.com/search-console", label: "Search Console" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[20rem_1fr]">
        <section aria-label="Score SEO" className="border border-line bg-paper p-6">
          <p className="text-sm text-muted">Score SEO du site</p>
          <p className={cn("mt-2 font-display text-7xl font-semibold tracking-[-0.05em]", tone(score))}>
            {score}
            <span className="text-2xl text-muted">/100</span>
          </p>
          <p className={cn("mt-1 font-semibold", tone(score))}>{verdict(score)}</p>
          <ul className="mt-6 space-y-4">
            {areas.map((a) => (
              <li key={a.name}>
                <div className="flex justify-between text-sm">
                  <span>
                    {a.name} <span className="text-muted">({a.share} %)</span>
                  </span>
                  <span className="font-semibold">{a.score}</span>
                </div>
                <div className="mt-1.5 h-1.5 bg-mist">
                  <div className={cn("h-full", bar(a.score))} style={{ width: `${a.score}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-muted">
            Ce score vérifie les réglages et les contenus de votre site. Il ne vient pas de Google et ne garantit pas une position dans les résultats.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {tools.map((t) => (
              <ALink key={t.href} href={t.href} tone="outline" target="_blank" rel="noopener noreferrer">
                {t.label} <ExternalLink className="size-3.5" aria-hidden />
              </ALink>
            ))}
          </div>
        </section>
        <div className="grid content-start gap-6 lg:grid-cols-2">
          {areas
            .filter((a) => a.checks.length)
            .map((a) => (
              <Panel key={a.name} title={a.name}>
                <Checks items={a.checks} />
              </Panel>
            ))}
        </div>
      </div>

      <Panel title="Pages" description="Les pages à améliorer en premier. Ouvrez une ligne pour voir le détail.">
        <ul className="-my-5 divide-y divide-line">
          {pages.map((p) => (
            <li key={`${p.id}-${p.locale}`}>
              <details className="group">
                <summary className="flex min-h-12 cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-sm hover:text-red-text">
                  <span className={cn("w-9 shrink-0 font-display text-lg font-semibold", tone(p.score))}>{p.score}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                  <span className="text-xs text-muted">{p.group}</span>
                  <span className="w-6 text-xs uppercase text-muted">{p.locale}</span>
                </summary>
                <div className="pb-5 pl-0 sm:pl-13">
                  <Checks items={p.checks} />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <ALink href={p.editHref} tone="dark">Modifier</ALink>
                    <ALink href={p.url} tone="outline" target="_blank">
                      Voir la page <ExternalLink className="size-3.5" aria-hidden />
                    </ALink>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function Checks({ items }: { items: SeoCheck[] }) {
  return (
    <ul className="space-y-3">
      {items.toSorted((a, b) => Number(a.ok) - Number(b.ok)).map((c) => (
        <li key={c.label} className="flex gap-3 text-sm">
          {c.ok ? <Check className="mt-0.5 size-4 shrink-0 text-[#166534]" aria-label="Validé" /> : <X className="mt-0.5 size-4 shrink-0 text-red" aria-label="À corriger" />}
          <div>
            <p className={c.ok ? undefined : "font-medium"}>{c.label}</p>
            {!c.ok && (
              <p className="mt-0.5 text-muted">
                {c.advice}{" "}
                {c.href && (
                  <Link href={c.href} className="text-ink underline underline-offset-4 hover:text-red-text">
                    Corriger
                  </Link>
                )}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
