import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { ServiceVisual, VisualTag, type ServiceShots } from "@/components/mock/service-visual";
import { ServiceIcon } from "@/components/public/service-icon";
import type { ServiceItem } from "@/server/data/public/services";
import { InteractiveList } from "./interactive-list";

/** Quiet cards: icon, title, one sentence. The whole card is the link and turns black on hover. */
export function ServiceCards({ services, headingLevel = 3 }: { services: ServiceItem[]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <Reveal as="ul" className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:gap-5" stagger={0.05}>
      {services.map((s) => (
        <li
          key={s.id}
          data-reveal
          className="group relative flex flex-col rounded-[1.25rem] bg-mist p-6 transition-colors duration-300 has-[a:focus-visible]:bg-ink has-[a:focus-visible]:text-paper hover:bg-ink hover:text-paper sm:min-h-[18rem] sm:p-7 sm:max-lg:last:odd:col-span-2 xl:min-h-[20rem] xl:p-8"
        >
          <div className="flex items-start justify-between">
            <span className="grid size-14 place-items-center rounded-2xl bg-paper text-red-text transition-colors duration-300 group-has-[a:focus-visible]:bg-red-fill group-has-[a:focus-visible]:text-paper group-hover:bg-red-fill group-hover:text-paper">
              <ServiceIcon name={s.icon} className="size-7" />
            </span>
            <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-6 transition-transform duration-300 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1" />
          </div>
          <H className="mt-8 text-[1.5rem] font-bold leading-[1.15] tracking-[-0.03em] sm:mt-auto sm:pt-10 xl:text-[1.7rem] xl:leading-[1.15]">
            <Link
              href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}
              className="after:absolute after:inset-0 after:rounded-[1.25rem] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-offset-2 focus-visible:after:outline-red"
            >
              {s.title}
            </Link>
          </H>
          <p className="mt-3 max-w-[42ch] text-base leading-relaxed text-muted transition-colors duration-300 group-has-[a:focus-visible]:text-paper/75 group-hover:text-paper/75">{s.shortDescription}</p>
        </li>
      ))}
    </Reveal>
  );
}

export async function ServicesSection({ locale, services }: { locale: Locale; services: ServiceItem[] }) {
  const t = await getTranslations({ locale, namespace: "servicesSection" });
  return (
    <section aria-labelledby="services-title" className="section-pad border-t border-line">
      <div className="container-site">
        <Label className="mb-6">{t("label")}</Label>
        <SplitHeading id="services-title" className="max-w-[18ch] text-h2 font-bold">{t("title")}<span className="text-red">.</span></SplitHeading>
        <p className="mb-12 mt-6 max-w-2xl text-lead text-muted md:mb-16">{t("intro")}</p>
        <ServiceCards services={services} />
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
