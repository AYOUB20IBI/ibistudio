import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { resolveLocale } from "@/i18n/server";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs } from "@/components/ui/page-parts";
import { Cover } from "@/components/ui/media";
import { Markdown } from "@/components/ui/markdown";
import { JsonLd } from "@/components/ui/json-ld";
import { ImageReveal } from "@/components/animation/effects";
import { RevealText } from "@/components/animation/reveal";
import { ContactCta } from "@/components/sections/home-sections";
import { getSiteSettings } from "@/server/data/public/settings";
import { getPostBySlug, getPublishedPostSlugs } from "@/server/data/public/content";
import { buildMetadata, localizedUrl, truncate } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };
type PostHref = { pathname: "/blog/[slug]"; params: { slug: string } };
const href = (slug: string): PostHref => ({ pathname: "/blog/[slug]", params: { slug } });

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const slugs = (await getPublishedPostSlugs()).filter((s) => s.locale === params.locale);
  return slugs.length ? slugs.map((s) => ({ slug: s.slug })) : [{ slug: "__none__" }];
}

async function load(params: Props["params"]) {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const res = await getPostBySlug(locale, slug);
  if (res.kind === "missing") notFound();
  if (res.kind === "redirect") permanentRedirect(getPathname({ locale, href: href(res.slug) }));
  return { locale, post: res.post };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, post } = await load(params);
  const settings = await getSiteSettings();
  const hrefs = Object.fromEntries(Object.entries(post.slugs).map(([l, s]) => [l, href(s!)])) as Partial<Record<Locale, PostHref>>;
  return buildMetadata({
    locale,
    href: href(post.slug),
    hrefs,
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || truncate(post.content),
    image: post.cover,
    settings,
    type: "article",
  });
}

export default async function PostPage({ params }: Props) {
  const { locale, post } = await load(params);
  const [t, nav, tc, settings] = await Promise.all([
    getTranslations({ locale, namespace: "blogPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getSiteSettings(),
  ]);

  return (
    <article className="pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <div className="container-site">
        <Breadcrumbs locale={locale} items={[{ label: nav("blog"), href: "/blog" }, { label: post.title }]} />
        <header className="mx-auto max-w-4xl pb-12">
          {post.publishedAt && (
            <p className="mb-6 font-mono text-xs uppercase tracking-[0.14em] text-red">
              <time dateTime={post.publishedAt.toISOString()}>{t("published", { date: formatDate(post.publishedAt, locale) })}</time>
            </p>
          )}
          <RevealText as="h1" text={post.title} immediate className="text-h1" />
          {post.excerpt && <p className="mt-8 text-lead text-muted">{post.excerpt}</p>}
        </header>
        {post.cover && (
          <ImageReveal immediate className="aspect-[16/9]">
            <Cover src={post.cover} alt={post.coverAlt} sizes="100vw" priority placeholderLabel={tc("noCover")} className="absolute inset-0" />
          </ImageReveal>
        )}
        <div className="mx-auto max-w-3xl py-16 md:py-24">
          <Markdown source={post.content} className="prose-ib" />
          <Link href="/blog" className="mt-16 inline-flex items-center gap-2 font-display font-semibold hover:text-red">
            <ArrowLeft className="size-4" aria-hidden /> {t("backToBlog")}
          </Link>
        </div>
      </div>
      <ContactCta locale={locale} settings={settings} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt || truncate(post.content),
          url: localizedUrl(locale, href(post.slug)),
          inLanguage: locale,
          ...(post.cover ? { image: post.cover } : {}),
          ...(post.publishedAt ? { datePublished: post.publishedAt.toISOString() } : {}),
          dateModified: post.updatedAt.toISOString(),
          author: { "@type": "Organization", name: settings.studioName },
          publisher: { "@type": "Organization", name: settings.studioName },
        }}
      />
    </article>
  );
}
