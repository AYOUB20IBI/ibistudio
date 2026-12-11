"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Loader2, Plus, Search } from "lucide-react";
import { flexRender, tableFeatures, useTable, type ColumnDef } from "@tanstack/react-table";
import { cn } from "@/lib/utils";
import { ALink, AInput, ASelect, ConfirmAction, EmptyState, StatusBadge } from "./ui";

export type ColumnSpec = {
  key: string;
  header: string;
  kind?: "text" | "strong" | "status" | "date" | "datetime" | "image" | "mono" | "bool" | "muted";
  sortable?: boolean;
  className?: string;
};

export type Row = { id: string; href?: string; [key: string]: unknown };

type DeleteAction = (id: string) => Promise<{ ok: true; message?: string } | { ok: false; error: string }>;

const features = tableFeatures({});

function formatCell(kind: ColumnSpec["kind"], value: unknown) {
  if (value === null || value === undefined || value === "") return <span className="text-muted/60">—</span>;
  switch (kind) {
    case "status":
      return <StatusBadge value={String(value)} />;
    case "date":
    case "datetime": {
      const d = new Date(String(value));
      return (
        <time dateTime={d.toISOString()} className="whitespace-nowrap text-muted">
          {new Intl.DateTimeFormat("fr-FR", kind === "date" ? { dateStyle: "medium" } : { dateStyle: "short", timeStyle: "short" }).format(d)}
        </time>
      );
    }
    case "image":
      return (
        <span className="relative block size-12 overflow-hidden bg-mist">
          <Image src={String(value)} alt="" fill sizes="48px" className="object-cover" unoptimized={!String(value).includes("res.cloudinary.com")} />
        </span>
      );
    case "bool":
      return value ? <span className="font-mono text-xs text-red">●</span> : <span className="text-muted/50">—</span>;
    case "mono":
      return <span className="font-mono text-xs">{String(value)}</span>;
    case "strong":
      return <span className="font-medium text-ink">{String(value)}</span>;
    case "muted":
      return <span className="text-muted">{String(value)}</span>;
    default:
      return String(value);
  }
}

/** Server-driven table: sorting, search, filters and pagination live in the URL. */
export function DataTable({
  rows,
  columns,
  total,
  page,
  pageSize,
  sort,
  dir,
  deleteAction,
  deleteLabel = "cet élément",
  emptyTitle = "Aucun résultat",
}: {
  rows: Row[];
  columns: ColumnSpec[];
  total: number;
  page: number;
  pageSize: number;
  sort?: string;
  dir?: "asc" | "desc";
  deleteAction?: DeleteAction;
  deleteLabel?: string;
  emptyTitle?: string;
}) {
  const { setParams, pending } = useUrlParams();

  const columnDefs = useMemo<ColumnDef<typeof features, Row>[]>(
    () => [
      ...columns.map(
        (c): ColumnDef<typeof features, Row> => ({
          id: c.key,
          accessorFn: (row: Row) => row[c.key],
          header: () =>
            c.sortable ? (
              <button
                type="button"
                className="inline-flex items-center gap-1 hover:text-ink"
                onClick={() => setParams({ sort: c.key, dir: sort === c.key && dir === "asc" ? "desc" : "asc", page: null })}
                aria-label={`Trier par ${c.header}`}
              >
                {c.header}
                {sort === c.key ? dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-40" />}
              </button>
            ) : (
              c.header
            ),
          cell: (ctx) => {
            const content = formatCell(c.kind, ctx.getValue());
            const href = ctx.row.original.href;
            return c === columns[0] && href ? (
              <Link href={href} className="font-medium text-ink hover:text-red">
                {content}
              </Link>
            ) : (
              content
            );
          },
        }),
      ),
      {
        id: "_actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: (ctx) => (
          <div className="flex justify-end gap-2">
            {ctx.row.original.href && (
              <ALink href={ctx.row.original.href} tone="outline" className="min-h-9 px-3">
                Modifier
              </ALink>
            )}
            {deleteAction && (
              <ConfirmAction
                className="min-h-9 px-3"
                action={() => deleteAction(ctx.row.original.id)}
                description={`Supprimer ${deleteLabel} ? Cette action est définitive.`}
              />
            )}
          </div>
        ),
      },
    ],
    [columns, sort, dir, setParams, deleteAction, deleteLabel],
  );

  const table = useTable({ features, columns: columnDefs, data: rows, getRowId: (r: Row) => r.id });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (!rows.length) return <EmptyState title={emptyTitle} text="Modifiez la recherche ou les filtres, ou créez un nouvel élément." />;

  return (
    <div className={cn("relative transition-opacity", pending && "opacity-60")} aria-busy={pending}>
      <div className="overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-mist/60">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} scope="col" className="px-4 py-3 font-mono text-[0.7rem] font-normal uppercase tracking-wider text-muted">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0 hover:bg-mist/40">
                {r.getAllCells().map((cell) => (
                  <td key={cell.id} className={cn("px-4 py-3 align-middle", columns.find((c) => c.key === cell.column.id)?.className)}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>
          {total} résultat{total > 1 ? "s" : ""} · page {page} / {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center border border-line bg-paper hover:border-ink disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => setParams({ page: String(page - 1) })}
            aria-label="Page précédente"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center border border-line bg-paper hover:border-ink disabled:opacity-40"
            disabled={page >= totalPages}
            onClick={() => setParams({ page: String(page + 1) })}
            aria-label="Page suivante"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [pending, start] = useTransition();
  const setParams = useMemo(
    () => (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(search.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      const qs = next.toString();
      start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [router, pathname, search],
  );
  return { setParams, pending };
}

export type FilterSpec = { name: string; label: string; options: { value: string; label: string }[] };

/** Debounced search + server-side filters, synced with the URL. */
export function ListToolbar({ filters = [], createHref, createLabel = "Nouveau", placeholder = "Rechercher…" }: { filters?: FilterSpec[]; createHref?: string; createLabel?: string; placeholder?: string }) {
  const search = useSearchParams();
  const { setParams, pending } = useUrlParams();
  const [q, setQ] = useState(search.get("q") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <div className="mb-5 flex flex-wrap items-end gap-3">
      <div className="relative min-w-56 flex-1">
        <label htmlFor="list-search" className="sr-only">Rechercher</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <AInput
          id="list-search"
          type="search"
          value={q}
          placeholder={placeholder}
          className="pl-9"
          onChange={(e) => {
            const value = e.target.value;
            setQ(value);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setParams({ q: value.trim() || null, page: null }), 350);
          }}
        />
        {pending && <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted" aria-label="Chargement" />}
      </div>
      {filters.map((f) => (
        <div key={f.name}>
          <label htmlFor={`f-${f.name}`} className="sr-only">{f.label}</label>
          <ASelect
            id={`f-${f.name}`}
            value={search.get(f.name) ?? ""}
            onChange={(e) => setParams({ [f.name]: e.target.value || null, page: null })}
          >
            <option value="">{f.label} : tous</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </ASelect>
        </div>
      ))}
      {createHref && (
        <ALink href={createHref} tone="primary">
          <Plus className="size-4" aria-hidden /> {createLabel}
        </ALink>
      )}
    </div>
  );
}

/** Standalone URL pager (used by grids that are not tables). */
export function Pager({ page, total, pageSize }: { page: number; total: number; pageSize: number }) {
  const { setParams, pending } = useUrlParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;
  return (
    <div className={cn("mt-5 flex items-center justify-between gap-3 text-sm text-muted", pending && "opacity-60")}>
      <p>{total} élément{total > 1 ? "s" : ""} · page {page} / {totalPages}</p>
      <div className="flex gap-2">
        <button type="button" className="inline-flex size-9 items-center justify-center border border-line bg-paper hover:border-ink disabled:opacity-40" disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) })} aria-label="Page précédente">
          <ChevronLeft className="size-4" />
        </button>
        <button type="button" className="inline-flex size-9 items-center justify-center border border-line bg-paper hover:border-ink disabled:opacity-40" disabled={page >= totalPages} onClick={() => setParams({ page: String(page + 1) })} aria-label="Page suivante">
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
