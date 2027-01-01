import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs, PageIntro, PAGE_TOP, Pagination, parsePage } from "@/components/ui/page-parts";
import { ProjectFeature } from "@/components/public/project-feature";
import { ProjectFilters } from "@/components/public/project-filters";
import { AnimatedGrid } from "@/components/public/project-grid";
import { ContactSection } from "@/components/sections/contact";
import { getSiteSettings } from "@/server/data/public/settings";
import { getProjectFilters, listPublishedProjects } from "@/server/data/public/projects";
import { JsonLd } from "@/components/ui/json-ld";
import { collectionNode, graph } from "@/lib/schema";
import { buildMetadata, pageTexts } from "@/lib/seo";
import { PAGE_SIZE } from "@/config/site";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Props = { params: Promise<{ locale: string }>; searchParams: SearchParams };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.projects" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/projets", ...pageTexts(settings, "projects", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function ProjectsPage({ params, searchParams }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav, settings, { items: projects }] = await Promise.all([
    getTranslations({ locale, namespace: "projectsPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getSiteSettings(),
    listPublishedProjects(locale, { page: 1, pageSize: PAGE_SIZE.projects }),
  ]);
  return (
    <>
      <div className={`container-site ${PAGE_TOP}`}>
        <PageIntro label={t("label")} title={t("title")} intro={t("intro")}>
          <Breadcrumbs locale={locale} items={[{ label: nav("projects") }]} />
        </PageIntro>
        <Suspense fallback={<GridSkeleton />}>
          <ProjectsListing locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
      <ContactSection locale={locale} settings={settings} />
      {settings.seo.schemas.projects && (
        <JsonLd
          data={graph(
            collectionNode(
              locale,
              { title: t("title"), description: t("intro"), href: "/projets" },
              projects.map((p) => ({ title: p.title, href: { pathname: "/projets/[slug]", params: { slug: p.slug } } })),
            ),
          )}
        />
      )}
    </>
  );
}

async function ProjectsListing({ locale, searchParams }: { locale: Locale; searchParams: SearchParams }) {
  const sp = await searchParams;
  const rawCategory = Array.isArray(sp.categorie) ? sp.categorie[0] : sp.categorie;
  const page = parsePage(sp.page);
  const [t, filters] = await Promise.all([
    getTranslations({ locale, namespace: "projectsPage" }),
    getProjectFilters(locale),
  ]);
  const category = filters.some((f) => f.key === rawCategory) ? rawCategory : undefined;
  const { items, total } = await listPublishedProjects(locale, { categoryKey: category, page, pageSize: PAGE_SIZE.projects });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE.projects));

  return (
    <div className="py-10 md:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <ProjectFilters filters={filters} active={category} label={t("filter")} all={t("all")} />
        <p className="font-mono text-sm text-muted" role="status">{t("count", { count: total })}</p>
      </div>

      {items.length ? (
        <AnimatedGrid filterKey={`${category ?? "all"}-${page}`} className="grid gap-4 md:grid-cols-2 xl:gap-6">
          {items.map((p, i) => (
            <ProjectFeature key={p.id} locale={locale} project={p} index={(page - 1) * PAGE_SIZE.projects + i} headingLevel={2} priority={i < 2} />
          ))}
        </AnimatedGrid>
      ) : (
        <p className="rounded-xl bg-mist px-8 py-20 text-center text-lead text-muted">{t("empty")}</p>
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
    <div className="grid gap-4 py-14 md:grid-cols-2" aria-busy="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/3] animate-pulse rounded-xl bg-mist" />
          <div className="mt-6 h-6 w-2/3 animate-pulse bg-mist" />
          <div className="mt-3 h-4 w-1/2 animate-pulse bg-mist" />
        </div>
      ))}
    </div>
  );
}
