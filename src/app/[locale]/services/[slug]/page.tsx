import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getMessages, getTranslations } from "next-intl/server";
import { ArrowRight, Check } from "lucide-react";
import { resolveLocale } from "@/i18n/server";
import { getPathname, Link } from "@/i18n/navigation";
import { Breadcrumbs, PAGE_TOP } from "@/components/ui/page-parts";
import { ButtonLink } from "@/components/ui/button";
import { NoBreak } from "@/components/ui/no-break";
import { Markdown } from "@/components/ui/markdown";
import { JsonLd } from "@/components/ui/json-ld";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { ServiceIcon } from "@/components/public/service-icon";
import { Accordion } from "@/components/public/accordion";
import { faqJsonLd } from "@/components/sections/faq";
import { ContactSection } from "@/components/sections/contact";
import { pickShots, ServiceVisual, VisualTag } from "@/components/mock/service-visual";
import { ProjectFeature } from "@/components/public/project-feature";
import { getSiteSettings } from "@/server/data/public/settings";
import { getPublishedServiceSlugs, getRetiredServiceSlugs, getServiceBySlug, listServices } from "@/server/data/public/services";
import { getProjectsForService, listPublishedProjects } from "@/server/data/public/projects";
import { PAGE_SIZE } from "@/config/site";
import { planForService } from "@/lib/pricing";
import { areasServed, organizationRef, planOffer } from "@/lib/schema";
import { buildMetadata, localizedUrl, truncate } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const [current, retired] = await Promise.all([getPublishedServiceSlugs(), getRetiredServiceSlugs()]);
  const slugs = new Set([...current, ...retired].filter((s) => s.locale === params.locale).map((s) => s.slug));
  return slugs.size ? [...slugs].map((slug) => ({ slug })) : [{ slug: "__none__" }];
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

type Extra = {
  seoTitle: string;
  seoDescription: string;
  tagline: string;
  capabilities: { title: string; text: string }[];
  uses: string[];
  faq: { question: string; answer: string }[];
};

/** Editorial details for known services. A service created in the back office simply has none. */
async function detailsFor(locale: Locale, key: string): Promise<Extra | null> {
  const { serviceDetails } = await getMessages({ locale });
  return (serviceDetails as Record<string, Extra>)[key] ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, service } = await load(params);
  const [settings, extra] = await Promise.all([getSiteSettings(), detailsFor(locale, service.key)]);
  const hrefs = Object.fromEntries(
    Object.entries(service.slugs).map(([l, s]) => [l, { pathname: "/services/[slug]" as const, params: { slug: s! } }]),
  ) as Partial<Record<Locale, { pathname: "/services/[slug]"; params: { slug: string } }>>;
  return buildMetadata({
    locale,
    href: { pathname: "/services/[slug]", params: { slug: service.slug } },
    hrefs,
    title: service.seoTitle || extra?.seoTitle || service.title,
    description: service.seoDescription || extra?.seoDescription || truncate(service.shortDescription),
    settings,
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { locale, service } = await load(params);
  const [t, nav, tc, tpr, all, related, extra, settings, { items: projects }] = await Promise.all([
    getTranslations({ locale, namespace: "servicesPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "pricing" }),
    listServices(locale),
    getProjectsForService(locale, service.id),
    detailsFor(locale, service.key),
    getSiteSettings(),
    listPublishedProjects(locale, { page: 1, pageSize: PAGE_SIZE.projects }),
  ]);
  const plan = planForService(settings, service.key, locale);
  const others = all.filter((s) => s.id !== service.id);
  const shots = pickShots(related.length ? related : projects);
  const url = localizedUrl(locale, { pathname: "/services/[slug]", params: { slug: service.slug } });

  return (
    <article className={PAGE_TOP}>
      <div className="container-site">
        <Breadcrumbs locale={locale} items={[{ label: nav("services"), href: "/services" }, { label: service.title }]} />
        <header className="grid items-center gap-x-12 gap-y-10 pb-14 md:pb-20 lg:grid-cols-2">
          <div>
            <Label className="mb-6">{extra?.tagline ?? nav("services")}</Label>
            <SplitHeading as="h1" immediate className="text-h1">{service.title}</SplitHeading>
            <p className="mt-6 max-w-xl text-lead text-muted">{service.shortDescription}</p>
            {plan && (
              <p className="mt-6">
                <Link href="/tarifs" className="link-underline inline-flex min-h-9 items-center font-semibold">{tpr("from")}&nbsp;{plan.price}{plan.monthly && ` ${tpr("month")}`}</Link>
              </p>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href="/devis">{tc("requestQuote")}</ButtonLink>
              <ButtonLink href="/projets" variant="outline">{nav("projects")}</ButtonLink>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-xl bg-mist px-[7%] pb-[9%] pt-[7%]">
            <div aria-hidden className="dot-grid absolute right-0 top-0 h-1/3 w-1/3" />
            <div className="relative" data-service-visual={service.key}><ServiceVisual serviceKey={service.key} locale={locale} shots={shots} sizes="(min-width:1024px) 42vw, 86vw" large priority /></div>
            <VisualTag serviceKey={service.key} locale={locale} shots={shots} className="absolute bottom-3 left-3" />
          </div>
        </header>
      </div>

      {extra && (
        <section aria-labelledby="capabilities-title" className="section-pad border-t border-line">
          <div className="container-site">
            <SplitHeading id="capabilities-title" className="mb-10 text-h2 font-bold md:mb-14">{t("capabilities")}</SplitHeading>
            <Reveal as="ul" className="grid border-l border-t border-line sm:grid-cols-2 xl:grid-cols-4">
              {extra.capabilities.map((c, i) => (
                <li key={c.title} data-reveal className="border-b border-r border-line p-6 md:p-8">
                  <p className="font-mono text-sm text-red-text">0{i + 1}</p>
                  <h3 className="mt-4 text-[1.35rem] font-bold leading-tight tracking-[-0.025em]">{c.title}</h3>
                  <p className="mt-3 text-muted">{c.text}</p>
                </li>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      <section className="section-pad border-t border-line">
        <div className="container-site grid gap-x-16 gap-y-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Markdown source={service.description} className="prose-ib" />
            {extra && (
              <div className="mt-12 border-t border-line pt-8">
                <h2 className="text-h3 font-bold">{t("uses")}</h2>
                <ul className="mt-6 space-y-3">
                  {extra.uses.map((u) => <li key={u} className="flex gap-3 text-lead"><ArrowRight aria-hidden className="mt-1.5 size-5 shrink-0 text-red" />{u}</li>)}
                </ul>
              </div>
            )}
          </Reveal>
          {service.features.length > 0 && (
            <aside className="lg:col-span-5">
              <div className="rounded-xl bg-ink p-7 text-paper md:p-9 lg:sticky lg:top-24">
                <h2 className="text-h3 font-bold">{t("included")}</h2>
                <ul className="mt-6 divide-y divide-paper/15 border-y border-paper/15">
                  {service.features.map((f) => <li key={f} className="flex gap-3 py-3"><Check className="mt-1 size-5 shrink-0 text-red" aria-hidden />{f}</li>)}
                </ul>
                <ButtonLink href="/devis" className="mt-8 w-full">{tc("requestQuote")}</ButtonLink>
              </div>
            </aside>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section-pad border-t border-line">
          <div className="container-site">
            <SplitHeading id="related-title" className="mb-10 text-h2 font-bold">{t("related")}</SplitHeading>
            <div className="grid gap-4 md:grid-cols-2 xl:gap-6">
              {related.map((p, i) => <ProjectFeature key={p.id} locale={locale} project={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {extra && (
        <section aria-labelledby="service-faq-title" className="section-pad border-t border-line">
          <div className="container-site grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <SplitHeading id="service-faq-title" className="max-w-[12ch] text-h2 font-bold">{t("questions")}</SplitHeading>
            <Accordion items={extra.faq.map((f) => ({ id: f.question, ...f }))} />
          </div>
          {settings.seo.schemas.faq && <JsonLd data={faqJsonLd(extra.faq)} />}
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="others-title" className="section-pad border-t border-line">
          <div className="container-site">
            <h2 id="others-title" className="mb-8 text-h3 font-bold">{t("otherServices")}</h2>
            <ul className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
              {others.map((s) => (
                <li key={s.id} className="border-b border-r border-line">
                  <Link href={{ pathname: "/services/[slug]", params: { slug: s.slug } }} className="flex h-full items-center gap-4 p-5 transition-colors hover:bg-mist hover:text-red-text focus-visible:-outline-offset-2 md:p-6">
                    <ServiceIcon name={s.icon} className="size-6 shrink-0 text-red" />
                    <span className="font-display text-lg font-semibold leading-tight tracking-[-0.02em]"><NoBreak>{s.title}</NoBreak></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ContactSection locale={locale} settings={settings} />

      {settings.seo.schemas.services && <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.shortDescription,
          url,
          provider: organizationRef(settings),
          areaServed: areasServed(settings, locale),
          ...(plan ? { offers: planOffer(plan, locale) } : {}),
        }}
      />}
    </article>
  );
}
