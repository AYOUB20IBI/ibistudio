import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs, PageIntro, Pagination, parsePage } from "@/components/ui/page-parts";
import { Cover } from "@/components/ui/media";
import { AnimatedGrid } from "@/components/public/project-grid";
import { getSiteSettings } from "@/server/data/public/settings";
import { listPosts } from "@/server/data/public/content";
import { buildMetadata } from "@/lib/seo";
import { PAGE_SIZE } from "@/config/site";
import { formatDate } from "@/lib/utils";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Props = { params: Promise<{ locale: string }>; searchParams: SearchParams };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.blog" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/blog", title: t("title"), description: t("description"), settings });
}

export default async function BlogPage({ params, searchParams }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: "blogPage" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  return (
    <div className="container-site pb-24 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <PageIntro number="01" label={t("label")} title={t("title")} intro={t("intro")} highlight={["coulisses.", "scenes."]}>
        <Breadcrumbs locale={locale} items={[{ label: nav("blog") }]} />
      </PageIntro>
      <Suspense fallback={<div className="h-96 animate-pulse bg-mist my-16" aria-busy="true" />}>
        <PostsListing locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PostsListing({ locale, searchParams }: { locale: Locale; searchParams: SearchParams }) {
  const page = parsePage((await searchParams).page);
  const [t, tc, { items, total }] = await Promise.all([
    getTranslations({ locale, namespace: "blogPage" }),
    getTranslations({ locale, namespace: "common" }),
    listPosts(locale, { page, pageSize: PAGE_SIZE.posts }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE.posts));
  if (!items.length) return <p className="ib-hatch my-16 px-8 py-20 text-center text-lead text-muted">{t("empty")}</p>;

  return (
    <div className="py-16">
      <AnimatedGrid filterKey={String(page)} className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {items.map((post) => (
          <article key={post.id} className="group">
            <Link href={{ pathname: "/blog/[slug]", params: { slug: post.slug } }} className="block">
              <Cover
                src={post.cover}
                alt={post.coverAlt}
                sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                placeholderLabel={tc("noCover")}
                className="aspect-[16/10]"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
              />
              {post.publishedAt && (
                <time dateTime={post.publishedAt.toISOString()} className="mt-6 block font-mono text-xs uppercase tracking-[0.12em] text-muted">
                  {formatDate(post.publishedAt, locale)}
                </time>
              )}
              <h2 className="mt-3 text-[1.5rem] leading-tight tracking-[-0.02em] transition-colors group-hover:text-red">{post.title}</h2>
              {post.excerpt && <p className="mt-3 text-muted">{post.excerpt}</p>}
            </Link>
          </article>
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
