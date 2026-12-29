import { ParallaxLayers } from "@/components/animation/effects";
import { SmartImage } from "@/components/ui/media";
import type { ProjectCard } from "@/server/data/public/projects";
import type { Locale } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";

/** Two drifting columns of delivered websites. */
export async function ProjectWall({ locale, projects }: { locale: Locale; projects: ProjectCard[] }) {
  const t = await getTranslations({ locale, namespace: "projectsSection" });
  const shots = projects.filter((p) => p.cover).slice(0, 10);
  if (shots.length < 2) return null;
  const cols = [shots.filter((_, i) => i % 2 === 0), shots.filter((_, i) => i % 2 === 1)];
  return (
    <div className="lazy-panel relative h-[30rem] overflow-hidden rounded-xl bg-ink lg:sticky lg:top-24 lg:h-[min(44rem,calc(100svh-8rem))]">
      <ParallaxLayers amount={10} className="absolute inset-x-4 -top-10 grid grid-cols-2 gap-4 md:inset-x-6 md:gap-6">
        {cols.map((col, c) => (
          <div key={c} className={c ? "grid content-start gap-4 pt-24 md:gap-6" : "grid content-start gap-4 md:gap-6"}>
            {col.map((p) => (
              <div key={p.id} className="relative aspect-[16/10] overflow-hidden rounded-lg border border-paper/10">
                <SmartImage src={p.cover!} alt={p.coverAlt} fill sizes="(min-width:1024px) 22vw, 45vw" className="object-cover object-top" />
              </div>
            ))}
          </div>
        ))}
      </ParallaxLayers>
      <span className="absolute bottom-4 left-4 rounded-md bg-paper px-3 py-2 font-mono text-xs uppercase tracking-[0.04em] md:bottom-6 md:left-6">
        {t("label")}
      </span>
    </div>
  );
}
