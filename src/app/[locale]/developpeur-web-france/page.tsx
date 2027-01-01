import type { Metadata } from "next";
import { Check } from "lucide-react";
import { getMessages, getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs, PageIntro, PAGE_TOP } from "@/components/ui/page-parts";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { NoBreak } from "@/components/ui/no-break";
import { Reveal, SplitHeading } from "@/components/animation/reveal";
import { Accordion } from "@/components/public/accordion";
import { ProjectFeature } from "@/components/public/project-feature";
import { ServiceIcon } from "@/components/public/service-icon";
import { ContactSection } from "@/components/sections/contact";
import { PricingSection } from "@/components/sections/pricing";
import { faqJsonLd } from "@/components/sections/faq";
import { getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import { listPublishedProjects } from "@/server/data/public/projects";
import { organizationRef } from "@/lib/schema";
import { buildMetadata, localizedUrl, pageTexts } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

const HREF = "/developpeur-web-france";

/** Work shown here has a .fr address. */
const isFrench = (url: string | null) => Boolean(url && URL.canParse(url) && new URL(url).hostname.endsWith(".fr"));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.france" }), getSiteSettings()]);
  return buildMetadata({ locale, href: HREF, ...pageTexts(settings, "france", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function FrancePage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [{ francePage: p }, tc, nav, meta, settings, services, { items }] = await Promise.all([
    getMessages({ locale }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "meta.france" }),
    getSiteSettings(),
    listServices(locale),
    listPublishedProjects(locale, { page: 1, pageSize: 50 }),
  ]);
  const projects = items.filter((project) => isFrench(project.websiteUrl)).slice(0, 2);

  return (
    <>
      <div className={`container-site ${PAGE_TOP}`}>
        <PageIntro
          label={p.label}
          title={p.title}
          intro={p.intro}
          aside={
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/devis">{tc("requestQuote")}</ButtonLink>
              <ButtonLink href="/projets" variant="outline">{nav("projects")}</ButtonLink>
            </div>
          }
        >
          <Breadcrumbs locale={locale} items={[{ label: "France" }]} />
        </PageIntro>
      </div>

      <section aria-labelledby="why-title" className="section-pad">
        <div className="container-site">
          <SplitHeading id="why-title" className="mb-10 text-h2 font-bold md:mb-14">{p.whyTitle}</SplitHeading>
          <Reveal as="ul" className="grid border-l border-t border-line sm:grid-cols-2 xl:grid-cols-4">
            {p.why.map((c, i) => (
              <li key={c.title} data-reveal className="border-b border-r border-line p-6 md:p-8">
                <p className="font-mono text-sm text-red-text">0{i + 1}</p>
                <h3 className="mt-4 text-[1.35rem] font-bold leading-tight tracking-[-0.025em]">{c.title}</h3>
                <p className="mt-3 text-muted">{c.text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {projects.length > 0 && (
        <section aria-labelledby="france-projects-title" className="section-pad border-t border-line">
          <div className="container-site">
            <SplitHeading id="france-projects-title" className="mb-10 text-h2 font-bold">{p.projectsTitle}</SplitHeading>
            <div className="grid gap-4 md:grid-cols-2 xl:gap-6">
              {projects.map((project, i) => <ProjectFeature key={project.id} locale={locale} project={project} index={i} />)}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="france-services-title" className="section-pad border-t border-line">
        <div className="container-site">
          <SplitHeading id="france-services-title" className="max-w-[22ch] text-h2 font-bold">{p.servicesTitle}</SplitHeading>
          <p className="mb-10 mt-6 max-w-2xl text-lead text-muted">{p.servicesText}</p>
          <ul className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.id} className="border-b border-r border-line">
                <Link href={{ pathname: "/services/[slug]", params: { slug: s.slug } }} className="flex h-full gap-4 p-5 transition-colors hover:bg-mist hover:text-red-text focus-visible:-outline-offset-2 md:p-6">
                  <ServiceIcon name={s.icon} className="mt-0.5 size-6 shrink-0 text-red" />
                  <span>
                    <span className="block font-display text-lg font-semibold leading-tight tracking-[-0.02em]"><NoBreak>{s.title}</NoBreak></span>
                    <span className="mt-2 block text-muted">{s.shortDescription}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PricingSection locale={locale} settings={settings} currency="EUR" />

      <section aria-labelledby="check-title" className="section-pad bg-ink text-paper">
        <div className="container-site grid gap-x-16 gap-y-10 lg:grid-cols-2">
          <div>
            <SplitHeading id="check-title" className="max-w-[16ch] text-h2 font-bold">{p.checkTitle}</SplitHeading>
            <p className="mt-6 max-w-lg text-lead text-paper/75">{p.checkText}</p>
          </div>
          <ul className="divide-y divide-paper/15 border-y border-paper/15">
            {p.checks.map((c) => <li key={c} className="flex gap-4 py-4 text-lead"><Check className="mt-1 size-5 shrink-0 text-red" aria-hidden />{c}</li>)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="france-faq-title" className="section-pad">
        <div className="container-site grid gap-x-16 gap-y-8 lg:grid-cols-2">
          <SplitHeading id="france-faq-title" className="max-w-[14ch] text-h2 font-bold">{p.faqTitle}</SplitHeading>
          <Accordion items={p.faq.map((f) => ({ id: f.question, ...f }))} />
        </div>
        {settings.seo.schemas.faq && <JsonLd data={faqJsonLd(p.faq)} />}
      </section>

      <ContactSection locale={locale} settings={settings} />

      {settings.seo.schemas.services && <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: meta("title"),
          description: meta("description"),
          url: localizedUrl(locale, HREF),
          provider: organizationRef(settings),
          areaServed: { "@type": "Country", name: "France" },
        }}
      />}
    </>
  );
}
