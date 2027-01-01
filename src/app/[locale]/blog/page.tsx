import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { ButtonLink } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs, PageIntro, PAGE_TOP, Pagination, parsePage } from "@/components/ui/page-parts";
import { PostCard } from "@/components/public/post-card";
import { AnimatedGrid } from "@/components/public/project-grid";
import { getSiteSettings } from "@/server/data/public/settings";
import { listPosts } from "@/server/data/public/content";
import { buildMetadata, pageTexts } from "@/lib/seo";
import { PAGE_SIZE } from "@/config/site";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Props = { params: Promise<{ locale: string }>; searchParams: SearchParams };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.blog" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/blog", ...pageTexts(settings, "blog", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function BlogPage({ params, searchParams }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: "blogPage" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  return (
    <div className={`container-site pb-24 ${PAGE_TOP}`}>
      <PageIntro label={t("label")} title={t("title")} intro={t("intro")}>
        <Breadcrumbs locale={locale} items={[{ label: nav("blog") }]} />
      </PageIntro>
      <Suspense fallback={<div className="my-16 h-96 animate-pulse rounded-xl bg-mist" aria-busy="true" />}>
        <PostsListing locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PostsListing({ locale, searchParams }: { locale: Locale; searchParams: SearchParams }) {
  const page = parsePage((await searchParams).page);
  const [t, nav, { items, total }] = await Promise.all([
    getTranslations({ locale, namespace: "blogPage" }),
    getTranslations({ locale, namespace: "nav" }),
    listPosts(locale, { page, pageSize: PAGE_SIZE.posts }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE.posts));
  if (!items.length) {
    return (
      <div className="my-12 rounded-xl border border-line p-8 md:my-20 md:p-12">
        <h2 className="text-h3 font-bold">{t("empty")}</h2>
        <p className="mt-3 max-w-xl text-lead text-muted">{t("emptyText")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/services">{nav("allServices")}</ButtonLink>
          <ButtonLink href="/contact" variant="outline">{nav("contact")}</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16">
      <AnimatedGrid filterKey={String(page)} className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {items.map((post) => (
          <PostCard key={post.id} locale={locale} post={post} headingLevel={2} sizes="(min-width:1024px) 30vw, (min-width:768px) 45vw, 90vw" />
        ))}
      </AnimatedGrid>
      <Pagination
        locale={locale}
        page={page}
        totalPages={totalPages}
        makeHref={(p) => ({ pathname: "/blog", query: p > 1 ? { page: String(p) } : {} })}
      />
    </div>
  );
}
