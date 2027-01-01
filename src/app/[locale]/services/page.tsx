import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Breadcrumbs, PageIntro, PAGE_TOP } from "@/components/ui/page-parts";
import { ServiceCards } from "@/components/sections/services";
import { ContactSection } from "@/components/sections/contact";
import { pickShots } from "@/components/mock/service-visual";
import { ProcessSection } from "@/components/sections/process";
import { getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import { listPublishedProjects } from "@/server/data/public/projects";
import { PAGE_SIZE } from "@/config/site";
import { JsonLd } from "@/components/ui/json-ld";
import { collectionNode, graph } from "@/lib/schema";
import { buildMetadata, pageTexts } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.services" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/services", ...pageTexts(settings, "services", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function ServicesPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav, services, settings, { items: projects }] = await Promise.all([
    getTranslations({ locale, namespace: "servicesPage" }),
    getTranslations({ locale, namespace: "nav" }),
    listServices(locale),
    getSiteSettings(),
    listPublishedProjects(locale, { page: 1, pageSize: PAGE_SIZE.projects }),
  ]);
  return (
    <>
      <div className={`container-site ${PAGE_TOP}`}>
        <PageIntro label={t("label")} title={t("title")} intro={t("intro")}>
          <Breadcrumbs locale={locale} items={[{ label: nav("services") }]} />
        </PageIntro>
        <div className="py-12 md:py-20">
          <ServiceCards locale={locale} services={services} shots={pickShots(projects)} headingLevel={2} />
        </div>
      </div>
      <ProcessSection locale={locale} />
      <ContactSection locale={locale} settings={settings} />
      {settings.seo.schemas.services && (
        <JsonLd
          data={graph(
            collectionNode(
              locale,
              { title: t("title"), description: t("intro"), href: "/services" },
              services.map((s) => ({ title: s.title, href: { pathname: "/services/[slug]", params: { slug: s.slug } } })),
            ),
          )}
        />
      )}
    </>
  );
}
