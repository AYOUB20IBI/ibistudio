import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Breadcrumbs, PageIntro } from "@/components/ui/page-parts";
import { ContactCta, WhySection } from "@/components/sections/home-sections";
import { ProcessSection } from "@/components/sections/process";
import { TechMarquee } from "@/components/sections/tech-marquee";
import { Reveal } from "@/components/animation/reveal";
import { LogoMark } from "@/components/brand/logo";
import { getSiteSettings } from "@/server/data/public/settings";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.studio" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/studio", title: t("title"), description: t("description"), settings });
}

export default async function StudioPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav, settings] = await Promise.all([
    getTranslations({ locale, namespace: "studioPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getSiteSettings(),
  ]);

  return (
    <>
      <div className="container-site pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <PageIntro number="01" label={t("label")} title={t("title")} highlight={["indépendant,", "independent"]}>
          <Breadcrumbs locale={locale} items={[{ label: nav("studio") }]} />
        </PageIntro>

        <div className="grid gap-16 py-16 md:py-24 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <div className="relative aspect-square max-w-md bg-red">
              <LogoMark className="size-full" />
              <span className="absolute -bottom-4 -right-4 bg-ink px-4 py-3 font-mono text-xs uppercase tracking-[0.14em] text-paper">
                {settings.slogan[locale]}
              </span>
            </div>
          </div>
          <Reveal className="space-y-12 lg:col-span-7" stagger={0.1}>
            <p data-reveal className="font-display text-[clamp(1.35rem,1.1rem+1vw,2rem)] leading-snug tracking-[-0.02em]">
              {t("intro")}
            </p>
            <div data-reveal className="grid gap-10 border-t border-line pt-10 sm:grid-cols-2">
              <div>
                <h2 className="eyebrow mb-4 !text-red">{t("missionTitle")}</h2>
                <p className="text-graphite">{t("missionText")}</p>
              </div>
              <div>
                <h2 className="eyebrow mb-4 !text-red">{t("approachTitle")}</h2>
                <p className="text-graphite">{t("approachText")}</p>
              </div>
            </div>
            <p data-reveal className="border-l-2 border-red pl-5 text-muted">{t("remote")}</p>
          </Reveal>
        </div>
      </div>
      <TechMarquee locale={locale} />
      <WhySection locale={locale} />
      <ProcessSection />
      <ContactCta locale={locale} settings={settings} />
    </>
  );
}
