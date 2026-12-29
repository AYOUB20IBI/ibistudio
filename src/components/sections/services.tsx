import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { ServiceVisual, VisualTag, type ServiceShots } from "@/components/mock/service-visual";
import type { ServiceItem } from "@/server/data/public/services";
import { InteractiveList } from "./interactive-list";

/** Bordered cards: text on the left, a cropped visual on a gray panel on the right. */
export async function ServiceCards({ locale, services, shots, headingLevel = 3 }: { locale: Locale; services: ServiceItem[]; shots: ServiceShots; headingLevel?: 2 | 3 }) {
  const [tc, td] = await Promise.all([getTranslations({ locale, namespace: "common" }), getTranslations({ locale, namespace: "serviceDetails" })]);
  const H = `h${headingLevel}` as const;
  return (
    <Reveal as="ul" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5" stagger={0.05}>
      {services.map((s, i) => {
        const taglineKey = `${s.key}.tagline` as "sites-web.tagline";
        return (
          <li key={s.id} data-reveal className="group relative grid min-h-[19rem] grid-cols-[1.1fr_1fr] overflow-hidden rounded-xl border border-line bg-paper transition-colors duration-300 hover:border-ink max-sm:grid-cols-1">
            <div className="flex flex-col p-5 sm:p-6">
              <p className="font-mono text-sm"><span className="text-red-text">{String(i + 1).padStart(2, "0")} /</span> <span className="text-muted">{td.has(taglineKey) ? td(taglineKey) : ""}</span></p>
              <H className="mt-4 text-[1.45rem] font-bold leading-[1.12] tracking-[-0.03em]">
                <Link href={{ pathname: "/services/[slug]", params: { slug: s.slug } }} className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-red">
                  {s.title}
                </Link>
              </H>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{s.shortDescription}</p>
              <span aria-hidden className="mt-auto flex items-center gap-2 pt-5 text-[0.95rem] font-semibold transition-colors group-hover:text-red-text">
                {tc("viewService")} <ArrowRight className="size-4 text-red transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
            <div className="lazy-panel relative overflow-hidden border-line bg-mist max-sm:h-56 max-sm:border-t sm:border-l">
              <div className="absolute left-[12%] top-[14%] w-[150%] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2 max-sm:w-[84%] sm:data-[fit]:w-[80%]" data-fit={s.key === "applications-mobiles" || undefined}>
                <ServiceVisual serviceKey={s.key} locale={locale} shots={shots} sizes="(min-width:1280px) 22vw, (min-width:640px) 32vw, 84vw" still />
              </div>
              <VisualTag serviceKey={s.key} locale={locale} shots={shots} className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate" />
            </div>
          </li>
        );
      })}
    </Reveal>
  );
}

export async function ServicesSection({ locale, services, shots }: { locale: Locale; services: ServiceItem[]; shots: ServiceShots }) {
  const t = await getTranslations({ locale, namespace: "servicesSection" });
  return (
    <section aria-labelledby="services-title" className="section-pad border-t border-line">
      <div className="container-site">
        <Label className="mb-6">{t("label")}</Label>
        <SplitHeading id="services-title" className="max-w-[18ch] text-h2 font-bold">{t("title")}<span className="text-red">.</span></SplitHeading>
        <p className="mb-12 mt-6 max-w-2xl text-lead text-muted md:mb-16">{t("intro")}</p>
        <ServiceCards locale={locale} services={services} shots={shots} />
      </div>
    </section>
  );
}

/** Dark editorial list: the preview follows hover and keyboard focus, and folds into an accordion on small screens. */
export async function InteractiveServices({ locale, services, shots }: { locale: Locale; services: ServiceItem[]; shots: ServiceShots }) {
  const t = await getTranslations({ locale, namespace: "interactive" });
  return (
    <section aria-labelledby="explore-title" className="section-pad relative overflow-hidden bg-ink text-paper">
      <div className="container-site relative">
        <Label dark className="mb-6">{t("label")}</Label>
        <SplitHeading id="explore-title" className="mb-10 max-w-[22ch] text-h2 font-bold md:mb-14">{t("title")}</SplitHeading>
        <InteractiveList
          discover={t("discover")}
          items={services.map((s) => ({
            id: s.id,
            slug: s.slug,
            title: s.title,
            text: s.shortDescription,
            visual: (
              <div className="lazy-panel relative aspect-[16/11] overflow-hidden rounded-xl border border-paper/15 bg-[#161616]">
                <div className="tech-grid absolute inset-0 [--grid-line:rgb(255_255_255/0.05)]" aria-hidden />
                <div className="absolute inset-x-[8%] top-[9%]">
                  <ServiceVisual serviceKey={s.key} locale={locale} shots={shots} sizes="(min-width:1024px) 40vw, 84vw" large still />
                </div>
                <VisualTag serviceKey={s.key} locale={locale} shots={shots} className="absolute bottom-3 left-3" />
              </div>
            ),
          }))}
        />
      </div>
    </section>
  );
}
