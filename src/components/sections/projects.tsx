import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Cross, Label } from "@/components/brand/graphics";
import { ProjectFeature } from "@/components/public/project-feature";
import { ProjectFilters } from "@/components/public/project-filters";
import { ButtonLink } from "@/components/ui/button";
import type { ProjectCard } from "@/server/data/public/projects";

/** Four delivered projects, two per row, one per row on phones. */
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
          <Reveal className="grid gap-4 md:grid-cols-2 xl:gap-6" stagger={0.09}>
            {projects.slice(0, 4).map((p, i) => (
              <div key={p.id} data-reveal>
                <ProjectFeature locale={locale} project={p} index={i} className="h-full" />
              </div>
            ))}
          </Reveal>
        </div>
        <div className="mt-10 flex justify-center">
          <ButtonLink href="/projets" variant="outline">{t("cta")}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
