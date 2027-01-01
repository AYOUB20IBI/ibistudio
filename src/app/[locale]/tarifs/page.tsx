import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages, getTranslations } from "next-intl/server";
import { Check, Plus } from "lucide-react";
import { resolveLocale } from "@/i18n/server";
import { Breadcrumbs, PageIntro, PAGE_TOP } from "@/components/ui/page-parts";
import { JsonLd } from "@/components/ui/json-ld";
import { SplitHeading } from "@/components/animation/reveal";
import { Accordion } from "@/components/public/accordion";
import { ContactSection } from "@/components/sections/contact";
import { faqJsonLd } from "@/components/sections/faq";
import { PricingSection } from "@/components/sections/pricing";
import { getSiteSettings } from "@/server/data/public/settings";
import { publicPlans } from "@/lib/pricing";
import { graph, offerCatalogNode } from "@/lib/schema";
import { buildMetadata, pageTexts } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.pricing" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/tarifs", ...pageTexts(settings, "pricing", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function PricingPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [{ pricing: p }, settings] = await Promise.all([getMessages({ locale }), getSiteSettings()]);
  const plans = publicPlans(settings, locale);
  if (!plans.length) notFound();
  const lists = [
    { title: p.includedTitle, items: p.included, icon: Check },
    { title: p.extraTitle, items: p.extra, icon: Plus },
  ];
  return (
    <>
      <div className={`container-site ${PAGE_TOP}`}>
        <PageIntro label={p.label} title={p.pageTitle} intro={p.intro}>
          <Breadcrumbs locale={locale} items={[{ label: p.label }]} />
        </PageIntro>
      </div>
      <PricingSection locale={locale} settings={settings} heading={false} />
      <section className="section-pad border-t border-line" aria-label={p.scope}>
        <div className="container-site grid gap-x-16 gap-y-12 lg:grid-cols-2">
          {lists.map(({ title, items, icon: Icon }) => (
            <div key={title}>
              <h2 className="text-h3 font-bold">{title}</h2>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {items.map((i) => <li key={i} className="flex gap-4 py-4"><Icon className="mt-1 size-5 shrink-0 text-red" aria-hidden />{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="pricing-faq-title" className="section-pad border-t border-line">
        <div className="container-site grid gap-x-16 gap-y-8 lg:grid-cols-2">
          <SplitHeading id="pricing-faq-title" className="max-w-[14ch] text-h2 font-bold">{p.faqTitle}</SplitHeading>
          <Accordion items={p.faq.map((f) => ({ id: f.question, ...f }))} />
        </div>
        {settings.seo.schemas.faq && <JsonLd data={faqJsonLd(p.faq)} />}
      </section>
      <ContactSection locale={locale} settings={settings} />
      {settings.seo.schemas.services && <JsonLd data={graph(offerCatalogNode(settings, locale, p.pageTitle, plans))} />}
    </>
  );
}
