import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs, PageIntro, Pagination, parsePage } from "@/components/ui/page-parts";
import { ProjectFeature } from "@/components/public/project-feature";
import { AnimatedGrid } from "@/components/public/project-grid";
import { ContactCta } from "@/components/sections/home-sections";
import { getSiteSettings } from "@/server/data/public/settings";
import { getProjectFilters, listPublishedProjects } from "@/server/data/public/projects";
import { buildMetadata } from "@/lib/seo";
import { PAGE_SIZE } from "@/config/site";
import { cn } from "@/lib/utils";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Props = { params: Promise<{ locale: string }>; searchParams: SearchParams };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.projects" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/projets", title: t("title"), description: t("description"), settings });
}

export default async function ProjectsPage({ params, searchParams }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav, settings] = await Promise.all([
    getTranslations({ locale, namespace: "projectsPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getSiteSettings(),
  ]);
  return (
    <>
      <div className="container-site pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <PageIntro number="01" label={t("label")} title={t("title")} intro={t("intro")} highlight={["durer.", "last."]}>
          <Breadcrumbs locale={locale} items={[{ label: nav("projects") }]} />
        </PageIntro>
        <Suspense fallback={<GridSkeleton />}>
          <ProjectsListing locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
      <ContactCta locale={locale} settings={settings} />
    </>
  );
}

async function ProjectsListing({ locale, searchParams }: { locale: Locale; searchParams: SearchParams }) {
  const sp = await searchParams;
  const rawCategory = Array.isArray(sp.categorie) ? sp.categorie[0] : sp.categorie;
  const page = parsePage(sp.page);
  const [t, tc, filters] = await Promise.all([
    getTranslations({ locale, namespace: "projectsPage" }),
    getTranslations({ locale, namespace: "common" }),
    getProjectFilters(locale),
  ]);
  const category = filters.some((f) => f.key === rawCategory) ? rawCategory : undefined;
  const { items, total } = await listPublishedProjects(locale, { categoryKey: category, page, pageSize: PAGE_SIZE.projects });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE.projects));

  const chip = "inline-flex min-h-11 items-center border px-4 font-mono text-xs uppercase tracking-[0.12em] transition-colors";
  return (
    <div className="py-14 md:py-20">
      {filters.length > 1 && (
        <nav aria-label={t("filter")} className="mb-14">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/projets"
                scroll={false}
                aria-current={!category ? "page" : undefined}
                className={cn(chip, !category ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}
              >
                {t("all")}
              </Link>
            </li>
            {filters.map((f) => (
              <li key={f.key}>
                <Link
                  href={{ pathname: "/projets", query: { categorie: f.key } }}
                  scroll={false}
                  aria-current={category === f.key ? "page" : undefined}
                  className={cn(chip, category === f.key ? "border-red bg-red text-paper" : "border-line hover:border-ink")}
                >
                  {f.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {items.length ? (
        <AnimatedGrid filterKey={`${category ?? "all"}-${page}`} className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <ProjectFeature
              key={p.id}
              project={p}
              index={(page - 1) * PAGE_SIZE.projects + i}
              placeholder={tc("noCover")}
              viewLabel={tc("viewProject")}
            />
          ))}
        </AnimatedGrid>
      ) : (
        <p className="ib-hatch px-8 py-20 text-center text-lead text-muted">{t("empty")}</p>
      )}

      <Pagination
        locale={locale}
        page={page}
        totalPages={totalPages}
        makeHref={(p) => ({ pathname: "/projets", query: { ...(category ? { categorie: category } : {}), ...(p > 1 ? { page: String(p) } : {}) } })}
      />
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid gap-x-8 gap-y-16 py-20 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/3] animate-pulse bg-mist" />
          <div className="mt-6 h-6 w-2/3 animate-pulse bg-mist" />
          <div className="mt-3 h-4 w-1/2 animate-pulse bg-mist" />
        </div>
      ))}
    </div>
  );
}
