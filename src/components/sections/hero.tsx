import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { ProjectCard } from "@/server/data/public/projects";
import { ButtonLink } from "@/components/ui/button";
import { Label } from "@/components/brand/graphics";
import { BrowserFrame } from "@/components/ui/showcase";
import { CodeMock, DashboardMock, DeliveryPhoneMock } from "@/components/mock/mocks";
import { NoBreak } from "@/components/ui/no-break";
import { cn } from "@/lib/utils";
import { HeroMotion } from "./hero-motion";

const chip = "absolute z-10 rounded-md border border-line bg-paper px-2.5 py-1.5 font-mono text-[0.625rem] uppercase leading-none tracking-[0.04em] shadow-[0_8px_20px_-10px_rgb(8_8_8/0.35)] sm:text-xs";

/** Homepage hero. The h1 carries both the activity line and the headline. */
export async function Hero({ locale, project, availability }: { locale: Locale; project: ProjectCard | null; availability?: string | null }) {
  const [t, tc] = await Promise.all([getTranslations({ locale, namespace: "hero" }), getTranslations({ locale, namespace: "common" })]);
  return (
    <HeroMotion className="relative overflow-hidden pt-[var(--header-h)]">
      <div className="container-site grid items-center gap-x-10 gap-y-12 py-12 md:py-16 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-2 lg:py-10">
        <div>
          <h1>
            <span data-hero-fade className="block">
              <Label>{t("label")}</Label>
            </span>
            <span className="mt-6 block font-bold text-display [&>span]:block">
              {[t("line1"), t("line2"), t("line3")].map((line, i) => (
                <span key={line} className="ib-line-mask overflow-hidden">
                  <span data-hero-line className={cn("block", i === 2 && "text-red")}>{line}{" "}</span>
                </span>
              ))}
            </span>
          </h1>
          <p data-hero-fade className="mt-6 max-w-[34rem] text-lead text-graphite/85"><NoBreak>{t("description")}</NoBreak></p>
          <div data-hero-fade className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href="/devis">{t("primary")}</ButtonLink>
            <ButtonLink href="/projets" variant="outline">{t("secondary")}</ButtonLink>
          </div>
          {availability && (
            <p data-hero-fade className="mt-6 flex items-center gap-2.5 text-sm text-muted">
              <span aria-hidden className="size-2 rounded-full bg-[#1f8a45]" /> {availability}
            </p>
          )}
        </div>

        {/* Composition: one delivered website, the rest are demonstration interfaces */}
        <div data-hero-visual className="relative mx-auto aspect-[10/9.4] w-full max-w-[52rem] lg:mx-0">
          <div aria-hidden className="dot-grid absolute right-0 top-0 h-[34%] w-[26%]" />
          <div aria-hidden className="dot-grid absolute bottom-0 left-[4%] h-[24%] w-[30%]" />
          <span aria-hidden className="absolute -inset-y-6 left-[8%] w-px bg-line" />
          <span aria-hidden className="absolute -inset-y-6 right-[10%] w-px bg-line" />
          <span aria-hidden className="absolute inset-x-0 top-[14%] h-px bg-line" />

          {project?.cover ? (
            <div data-hero-item data-depth="10" className="absolute left-[14%] top-[4%] w-[66%]">
              <BrowserFrame src={project.cover} alt={project.coverAlt} url={project.websiteUrl} sizes="(min-width:1024px) 36vw, 66vw" priority />
              <span className={cn(chip, "right-[-6%] top-[20%] max-w-[60%] truncate")}>{project.title}</span>
            </div>
          ) : (
            <div data-hero-item data-depth="10" className="absolute left-[14%] top-[4%] w-[66%]"><DashboardMock locale={locale} /></div>
          )}
          <div data-hero-item data-depth="22" className="absolute right-0 top-[32%] w-[38%]"><CodeMock /></div>
          <div data-hero-item data-depth="34" className="absolute bottom-[4%] right-[1%] w-[62%]">
            <DashboardMock locale={locale} />
            <span className={cn(chip, "-bottom-3 right-[8%]")}>{t("tagSoftware")} · {tc("demo")}</span>
          </div>
          <div data-hero-item data-depth="50" className="absolute bottom-[6%] left-[3%] w-[27%]">
            <DeliveryPhoneMock locale={locale} />
            <span className={cn(chip, "bottom-[8%] left-[-8%] whitespace-nowrap")}>{t("tagMobile")} · {tc("demo")}</span>
          </div>
        </div>
      </div>
    </HeroMotion>
  );
}
