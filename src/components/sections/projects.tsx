import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Cross, Label } from "@/components/brand/graphics";
import { ProjectFeature } from "@/components/public/project-feature";
import { ProjectFilters } from "@/components/public/project-filters";
import { ButtonLink } from "@/components/ui/button";
import type { ProjectCard } from "@/server/data/public/projects";

/** Four delivered projects on an asymmetric 62/38 grid. */
export async function SelectedProjects({ locale, projects, filters }: { locale: Locale; projects: ProjectCard[]; filters: { key: string; name: string }[] }) {
  if (!projects.length) return null;
  const [t, tp] = await Promise.all([getTranslations({ locale, namespace: "projectsSection" }), getTranslations({ locale, namespace: "projectsPage" })]);
  return (
    <section aria-labelledby="projects-title" className="section-pad border-t border-line">
      <div className="container-site">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-7 md:mb-14">
          <div>
            <Label className="mb-6">{t("label")}</Label>
            <SplitHeading id="projects-title" className="text-h2 font-bold">
              {t("title1")} <br />
              {t("title2")}<span className="text-red">.</span>
            </SplitHeading>
            <p className="mt-5 text-lead text-muted">{t("intro")}</p>
          </div>
          <ProjectFilters filters={filters} label={tp("filter")} all={tp("all")} />
        </div>
        <div className="relative">
          <Cross className="left-0 top-0 -ml-2 -mt-2 text-ink/40 max-md:hidden" />
          <Cross className="left-full top-full ml-2 mt-2 text-ink/40 max-md:hidden" />
          <Reveal className="grid gap-4 md:grid-cols-5" stagger={0.09}>
            {projects.slice(0, 4).map((p, i) => {
              const wide = i % 4 === 0 || i % 4 === 3;
              return (
                <div key={p.id} data-reveal className={wide ? "md:col-span-3" : "md:col-span-2"}>
                  <ProjectFeature locale={locale} project={p} index={i} tall className="h-full" sizes={wide ? "(min-width:768px) 48vw, 90vw" : "(min-width:768px) 32vw, 90vw"} />
                </div>
              );
            })}
          </Reveal>
        </div>
        <div className="mt-10 flex justify-center">
          <ButtonLink href="/projets" variant="outline">{t("cta")}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
