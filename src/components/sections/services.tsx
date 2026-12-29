import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { ServiceVisual, VisualTag, type ServiceShots } from "@/components/mock/service-visual";
import { ServiceIcon } from "@/components/public/service-icon";
import { cn } from "@/lib/utils";
import type { ServiceItem } from "@/server/data/public/services";
import { InteractiveList } from "./interactive-list";

/** Ground behind each visual, chosen so the interface stands out and neighbours differ. */
const GROUNDS: Record<string, string> = {
  "sites-web": "bg-ink",
  "applications-mobiles": "bg-red-fill",
  "logiciels-de-gestion": "bg-ink",
  "seo-performance": "bg-ink",
};

/** Where the visual sits: wide interfaces run off the bottom, phones and diagrams are framed whole. */
const PLACES: Record<string, string> = {
  "applications-mobiles": "inset-x-[22%] top-[11%]",
  "api-automatisation": "inset-x-[7%] top-[22%]",
};

/** Slanted brand bands in the bottom-left corner; on hover they run across the card. */
function Stripes() {
  return (
    <span
      aria-hidden
      className="absolute inset-y-0 left-0 w-full -translate-x-[58%] -skew-x-[24deg] transition-transform duration-700 ease-out-expo group-has-[a:focus-visible]:translate-x-[16%] group-hover:translate-x-[16%]"
    >
      <span className="absolute inset-y-0 -left-full right-[3.4rem] bg-red-fill" />
      <span className="absolute inset-y-0 right-[2.3rem] w-[1.1rem] bg-red-dark" />
      <span className="absolute inset-y-0 right-[1.1rem] w-[0.6rem] bg-red-fill" />
      <span className="absolute inset-y-0 right-[0.35rem] w-[0.2rem] bg-red-fill" />
    </span>
  );
}

/** Cards: visual on top, title and one sentence, red bands at the foot. The whole card is the link. */
export function ServiceCards({ locale, services, shots, headingLevel = 3 }: { locale: Locale; services: ServiceItem[]; shots: ServiceShots; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <Reveal as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6" stagger={0.05}>
      {services.map((s, i) => (
        <li
          key={s.id}
          data-reveal
          className="group relative flex flex-col overflow-hidden rounded-[1.25rem] border border-line bg-paper transition-[border-color,box-shadow] duration-500 hover:border-ink hover:shadow-[0_24px_50px_-24px_rgb(8_8_8/0.35)] sm:max-lg:last:odd:col-span-2"
        >
          <div className={cn("lazy-panel relative aspect-[16/11] overflow-hidden", GROUNDS[s.key] ?? "bg-mist")}>
            <div className={cn("tech-grid absolute inset-0", GROUNDS[s.key] && "[--grid-line:rgb(255_255_255/0.08)]")} aria-hidden />
            <div className={cn("absolute transition-transform duration-700 ease-out-expo group-hover:-translate-y-2 group-hover:scale-[1.03]", PLACES[s.key] ?? "inset-x-[8%] top-[15%]")}>
              <ServiceVisual serviceKey={s.key} locale={locale} shots={shots} sizes="(min-width:1024px) 30vw, (min-width:640px) 46vw, 90vw" still />
            </div>
          </div>
          <div className="flex flex-1 flex-col px-6 pb-6 xl:px-7">
            <div className="flex items-end justify-between gap-3">
              <span className="relative -mt-7 grid size-14 shrink-0 place-items-center rounded-2xl border border-line bg-paper text-red-text transition-colors duration-300 group-hover:border-red-fill group-hover:bg-red-fill group-hover:text-paper">
                <ServiceIcon name={s.icon} className="size-7" />
              </span>
              <VisualTag serviceKey={s.key} locale={locale} shots={shots} className="translate-y-1 truncate text-muted" />
            </div>
            <H className="mt-5 text-[1.5rem] font-bold leading-[1.15] tracking-[-0.03em] xl:text-[1.6rem] xl:leading-[1.15]">
              <Link
                href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}
                className="after:absolute after:inset-0 after:z-10 after:rounded-[1.2rem] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-[3px] focus-visible:after:outline-ink"
              >
                {s.title}
              </Link>
            </H>
            <p className="mt-2.5 text-base leading-relaxed text-muted">{s.shortDescription}</p>
          </div>
          <div className="relative h-14 overflow-hidden">
            <Stripes />
            <span aria-hidden className="absolute left-6 top-1/2 -translate-y-1/2 font-mono text-sm font-medium text-paper xl:left-7">{String(i + 1).padStart(2, "0")}</span>
            <ArrowRight aria-hidden className="absolute right-6 top-1/2 size-5 -translate-y-1/2 transition-[color,translate] duration-500 group-has-[a:focus-visible]:text-paper group-hover:translate-x-1 group-hover:text-paper" />
          </div>
        </li>
      ))}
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
