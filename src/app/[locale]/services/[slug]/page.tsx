import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { resolveLocale } from "@/i18n/server";
import { getPathname, Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/ui/page-parts";
import { ButtonLink } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { JsonLd } from "@/components/ui/json-ld";
import { RevealText, Reveal } from "@/components/animation/reveal";
import { SectionNumber } from "@/components/animation/effects";
import { ServiceIcon } from "@/components/public/service-icon";
import { ProjectFeature } from "@/components/public/project-feature";
import { getSiteSettings } from "@/server/data/public/settings";
import { getPublishedServiceSlugs, getServiceBySlug, listServices } from "@/server/data/public/services";
import { getProjectsForService } from "@/server/data/public/projects";
import { buildMetadata, localizedUrl, truncate } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const slugs = (await getPublishedServiceSlugs()).filter((s) => s.locale === params.locale);
  return slugs.length ? slugs.map((s) => ({ slug: s.slug })) : [{ slug: "__none__" }];
}

async function load(params: Props["params"]) {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const res = await getServiceBySlug(locale, slug);
  if (res.kind === "missing") notFound();
  if (res.kind === "redirect") {
    permanentRedirect(getPathname({ locale, href: { pathname: "/services/[slug]", params: { slug: res.slug } } }));
  }
  return { locale, service: res.service };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, service } = await load(params);
  const settings = await getSiteSettings();
  const hrefs = Object.fromEntries(
    Object.entries(service.slugs).map(([l, s]) => [l, { pathname: "/services/[slug]" as const, params: { slug: s! } }]),
  ) as Partial<Record<Locale, { pathname: "/services/[slug]"; params: { slug: string } }>>;
  return buildMetadata({
    locale,
    href: { pathname: "/services/[slug]", params: { slug: service.slug } },
    hrefs,
    title: service.seoTitle || service.title,
    description: service.seoDescription || truncate(service.shortDescription),
    settings,
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { locale, service } = await load(params);
  const [t, nav, tc, all, related] = await Promise.all([
    getTranslations({ locale, namespace: "servicesPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    listServices(locale),
    getProjectsForService(locale, service.id),
  ]);
  const others = all.filter((s) => s.id !== service.id).slice(0, 4);

  return (
    <article className="pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <div className="container-site">
        <Breadcrumbs locale={locale} items={[{ label: nav("services"), href: "/services" }, { label: service.title }]} />
        <header className="grid gap-10 border-b border-line pb-16 lg:grid-cols-12 lg:items-end md:pb-24">
          <div className="lg:col-span-8">
            <div className="mb-8 flex items-center gap-4">
              <span className="inline-flex size-14 items-center justify-center bg-red text-paper">
                <ServiceIcon name={service.icon} className="size-7" />
              </span>
              <SectionNumber value="01" label={nav("services")} />
            </div>
            <RevealText as="h1" text={service.title} immediate className="text-h1" />
          </div>
          <p className="text-lead text-muted lg:col-span-4">{service.shortDescription}</p>
        </header>

        <div className="grid gap-16 py-16 md:py-24 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div data-reveal>
              <Markdown source={service.description} className="prose-ib" />
            </div>
          </Reveal>
          {service.features.length > 0 && (
            <aside className="lg:col-span-5">
              <div className="border border-ink p-8 md:p-10 lg:sticky lg:top-28">
                <h2 className="eyebrow mb-6 !text-ink">{t("included")}</h2>
                <ul className="space-y-4">
                  {service.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <Check className="mt-1 size-5 shrink-0 text-red" aria-hidden />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <ButtonLink href="/devis" className="mt-10 w-full">
                  {tc("requestQuote")}
                </ButtonLink>
              </div>
            </aside>
          )}
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="border-t border-line py-16 md:py-24">
            <h2 id="related-title" className="text-h2 mb-14">{t("related")}</h2>
            <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <ProjectFeature key={p.id} project={p} index={i} placeholder={tc("noCover")} viewLabel={tc("viewProject")} />
              ))}
            </div>
          </section>
        )}

        {others.length > 0 && (
          <section aria-labelledby="others-title" className="border-t border-line py-16 md:py-24">
            <h2 id="others-title" className="eyebrow mb-8">{t("otherServices")}</h2>
            <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {others.map((s) => (
                <li key={s.id} className="bg-paper">
                  <Link
                    href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}
                    className="group flex h-full flex-col gap-6 p-7 transition-colors hover:bg-ink hover:text-paper"
                  >
                    <ServiceIcon name={s.icon} className="size-7 text-red" />
                    <span className="font-display text-xl font-semibold tracking-[-0.02em]">{s.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section className="bg-ink py-20 text-paper md:py-28">
        <div className="container-site grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 className="text-h2">{t("ctaTitle", { service: service.title.toLowerCase() })}</h2>
            <p className="mt-6 max-w-xl text-lead text-paper/70">{t("ctaText")}</p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <ButtonLink href="/devis">{tc("requestQuote")}</ButtonLink>
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.shortDescription,
          url: localizedUrl(locale, { pathname: "/services/[slug]", params: { slug: service.slug } }),
          provider: { "@type": "ProfessionalService", name: "IBISTUDIO", url: localizedUrl(locale, "/") },
          areaServed: "Worldwide",
        }}
      />
    </article>
  );
}
