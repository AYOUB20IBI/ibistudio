import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function PageHeader({ title, description, back, actions }: { title: string; description?: string; back?: { href: string; label: string }; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
            <ChevronLeft className="size-3.5" aria-hidden /> {back.label}
          </Link>
        )}
        <h1 className="font-display text-2xl font-semibold tracking-[-0.03em] md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function AdminSkeleton() {
  return (
    <div className="lg:pl-64" aria-busy="true" aria-label="Chargement">
      <div className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-paper lg:block" />
      <div className="mx-auto max-w-[96rem] space-y-4 px-4 py-8 md:px-8">
        <div className="h-9 w-64 animate-pulse bg-line" />
        <div className="h-4 w-96 max-w-full animate-pulse bg-line/70" />
        <div className="grid gap-4 pt-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse bg-paper" />
          ))}
        </div>
        <div className="h-96 animate-pulse bg-paper" />
      </div>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement" className="space-y-3">
      <div className="h-10 w-full animate-pulse bg-paper" />
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="h-12 w-full animate-pulse bg-paper/70" />
      ))}
    </div>
  );
}
