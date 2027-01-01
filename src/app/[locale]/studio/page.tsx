import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Breadcrumbs, PageIntro, PAGE_TOP } from "@/components/ui/page-parts";
import { AboutPoints } from "@/components/sections/solutions";
import { ProjectWall } from "@/components/sections/project-wall";
import { ProcessSection } from "@/components/sections/process";
import { ContactSection } from "@/components/sections/contact";
import { TechSection } from "@/components/sections/tech";
import { SplitHeading } from "@/components/animation/reveal";
import { getSiteSettings } from "@/server/data/public/settings";
import { listPublishedProjects } from "@/server/data/public/projects";
import { JsonLd } from "@/components/ui/json-ld";
import { aboutNode, graph } from "@/lib/schema";
import { buildMetadata, pageTexts } from "@/lib/seo";
import { PAGE_SIZE } from "@/config/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.studio" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/studio", ...pageTexts(settings, "studio", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function StudioPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, ta, nav, settings, { items: projects }] = await Promise.all([
    getTranslations({ locale, namespace: "studioPage" }),
    getTranslations({ locale, namespace: "about" }),
    getTranslations({ locale, namespace: "nav" }),
    getSiteSettings(),
    listPublishedProjects(locale, { page: 1, pageSize: PAGE_SIZE.projects }),
  ]);

  return (
    <>
      <div className={`container-site ${PAGE_TOP}`}>
        <PageIntro label={ta("label")} title={t("title")} intro={t("remote")}>
          <Breadcrumbs locale={locale} items={[{ label: nav("studio") }]} />
        </PageIntro>
        <div className="grid gap-x-16 gap-y-12 py-14 md:py-24 lg:grid-cols-2">
          <div className="order-last lg:order-first"><ProjectWall locale={locale} projects={projects} /></div>
          <div>
            <p className="font-display text-h3 font-medium">{t("intro")}</p>
            <div className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
              {(["mission", "approach"] as const).map((k) => (
                <div key={k}>
                  <h2 className="text-xl tracking-[-0.02em]">{t(`${k}Title`)}</h2>
                  <p className="mt-3 text-muted">{t(`${k}Text`)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <section aria-labelledby="commitments-title" className="section-pad border-t border-line">
        <div className="container-site grid gap-x-16 gap-y-10 lg:grid-cols-2">
          <SplitHeading id="commitments-title" className="max-w-[14ch] text-h2 font-bold lg:sticky lg:top-28 lg:self-start">{ta("title")}</SplitHeading>
          <AboutPoints locale={locale} />
        </div>
      </section>
      <TechSection locale={locale} />
      <ProcessSection locale={locale} />
      <ContactSection locale={locale} settings={settings} />
      {settings.seo.schemas.organization && <JsonLd data={graph(aboutNode("AboutPage", settings, locale, { title: t("title"), description: t("remote"), href: "/studio" }))} />}
    </>
  );
}
