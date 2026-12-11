import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Breadcrumbs, PageIntro } from "@/components/ui/page-parts";
import { ServiceRows, ContactCta } from "@/components/sections/home-sections";
import { ProcessSection } from "@/components/sections/process";
import { getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.services" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/services", title: t("title"), description: t("description"), settings });
}

export default async function ServicesPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, ts, nav, services, settings] = await Promise.all([
    getTranslations({ locale, namespace: "servicesPage" }),
    getTranslations({ locale, namespace: "servicesSection" }),
    getTranslations({ locale, namespace: "nav" }),
    listServices(locale),
    getSiteSettings(),
  ]);
  return (
    <>
      <div className="container-site pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <PageIntro number="01" label={t("label")} title={t("title")} intro={t("intro")} highlight={["bien.", "well."]}>
          <Breadcrumbs locale={locale} items={[{ label: nav("services") }]} />
        </PageIntro>
        <div className="py-16 md:py-24">
          <ServiceRows services={services} detailsLabel={ts("details")} />
        </div>
      </div>
      <ProcessSection />
      <ContactCta locale={locale} settings={settings} />
    </>
  );
}
