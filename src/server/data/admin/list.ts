import "server-only";
import { PAGE_SIZE } from "@/config/site";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export type ListQuery = {
  q: string;
  page: number;
  sort?: string;
  dir: "asc" | "desc";
  filters: Record<string, string | undefined>;
  pageSize: number;
};

/** Parses list params from the URL (all values are untrusted). */
export async function parseListQuery(searchParams: SearchParams, filterKeys: string[] = []): Promise<ListQuery> {
  const sp = await searchParams;
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.slice(0, 120);
  };
  const page = Number(one("page"));
  return {
    q: (one("q") ?? "").trim(),
    page: Number.isInteger(page) && page > 0 ? page : 1,
    sort: one("sort"),
    dir: one("dir") === "asc" ? "asc" : "desc",
    filters: Object.fromEntries(filterKeys.map((k) => [k, one(k) || undefined])),
    pageSize: PAGE_SIZE.admin,
  };
}

/** Escapes LIKE wildcards in user search input. */
export function likeTerm(q: string) {
  return `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
}

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Resolves an `[id]` route param: "nouveau" means create, anything else must be a UUID. */
export async function resolveEditId(params: Promise<{ id: string }>): Promise<string | null | false> {
  const { id } = await params;
  if (id === "nouveau") return null;
  return isUuid(id) ? id : false;
}
