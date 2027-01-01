import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { localizedUrl, type Href } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { getSiteSettings } from "@/server/data/public/settings";
import { SplitHeading } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { JsonLd } from "./json-ld";


export type Crumb = { label: string; href?: Href };

export async function Breadcrumbs({ locale, items, dark = false }: { locale: Locale; items: Crumb[]; dark?: boolean }) {
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "common" }), getSiteSettings()]);
  const all: Crumb[] = [{ label: t("home"), href: "/" }, ...items];
  return (
    <>
      <nav aria-label={t("breadcrumb")} className="mb-8 md:mb-12">
        <ol className={cn("flex flex-wrap items-center gap-2 text-sm", dark ? "text-paper/60" : "text-muted")}>
          {all.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden className="text-red-text">/</span>}
              {c.href && i < all.length - 1 ? (
                <Link href={c.href} className={cn("link-underline", dark ? "hover:text-paper" : "hover:text-ink")}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current={i === all.length - 1 ? "page" : undefined} className={dark ? "text-paper" : "text-ink"}>
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {settings.seo.schemas.breadcrumbs && <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            ...(c.href ? { item: localizedUrl(locale, c.href) } : {}),
          })),
        }}
      />}
    </>
  );
}

/** Top padding that clears the fixed header. */
export const PAGE_TOP = "pt-[calc(var(--header-h)+2rem)] md:pt-[calc(var(--header-h)+3.5rem)]";

export function PageIntro({
  label,
  title,
  intro,
  children,
  aside,
}: {
  label: string;
  title: ReactNode;
  intro?: string;
  /** Breadcrumbs. */
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="border-b border-line pb-12 md:pb-20">
      {children}
      <Label className="mb-6">{label}</Label>
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
        <SplitHeading as="h1" immediate className="text-h1 lg:col-span-8">{title}</SplitHeading>
        <div className="lg:col-span-4">
          {intro && <p className="text-lead text-muted">{intro}</p>}
          {aside}
        </div>
      </div>
    </header>
  );
}

export async function Pagination({
  locale,
  page,
  totalPages,
  makeHref,
}: {
  locale: Locale;
  page: number;
  totalPages: number;
  makeHref: (page: number) => Href;
}) {
  if (totalPages <= 1) return null;
  const t = await getTranslations({ locale, namespace: "common" });
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const item = "inline-flex size-12 items-center justify-center rounded-[10px] border border-line font-mono text-sm transition-colors hover:border-ink";
  return (
    <nav aria-label={t("pagination")} className="mt-16 flex flex-wrap items-center gap-2">
      {page > 1 && (
        <Link href={makeHref(page - 1)} className={item} aria-label={t("previous")} scroll>
          <ChevronLeft className="size-4" />
        </Link>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={makeHref(p)}
          aria-current={p === page ? "page" : undefined}
          aria-label={t("page", { page: p, total: totalPages })}
          className={cn(item, p === page && "border-ink bg-ink text-paper")}
        >
          {p}
        </Link>
      ))}
      {page < totalPages && (
        <Link href={makeHref(page + 1)} className={item} aria-label={t("next")}>
          <ChevronRight className="size-4" />
        </Link>
      )}
    </nav>
  );
}

export function parsePage(value: string | string[] | undefined): number {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n > 0 && n < 10000 ? n : 1;
}
