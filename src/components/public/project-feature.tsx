import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { BrowserFrame, ProjectVisual } from "@/components/ui/showcase";
import type { ProjectCard } from "@/server/data/public/projects";
import { cn } from "@/lib/utils";

/** Bordered project card: screenshot on a gray panel, then category, title, excerpt and stack. */
export async function ProjectFeature({
  locale,
  project,
  index,
  className,
  sizes = "(min-width:1280px) 30vw, (min-width:768px) 45vw, 90vw",
  headingLevel = 3,
  tall = false,
  priority = false,
}: {
  locale: Locale;
  project: ProjectCard;
  index: number;
  className?: string;
  sizes?: string;
  headingLevel?: 2 | 3;
  /** Fixed-height visual, for rows that mix card widths. */
  tall?: boolean;
  priority?: boolean;
}) {
  const t = await getTranslations({ locale, namespace: "common" });
  const H = `h${headingLevel}` as const;
  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-xl border border-line bg-paper p-2.5 transition-colors duration-300 hover:border-ink", className)}>
      <div className={cn("relative overflow-hidden rounded-lg bg-mist", tall ? "h-[clamp(15rem,27vw,27rem)]" : "aspect-[16/10.5]")}>
        {project.cover && project.presentation === "web" ? (
          <div className="absolute left-1/2 top-[9%] w-[86%] max-w-[46rem] -translate-x-1/2 transition-transform duration-700 ease-out-expo group-hover:-translate-y-2">
            <BrowserFrame src={project.cover} alt={project.coverAlt} url={project.websiteUrl} sizes={sizes} priority={priority} />
          </div>
        ) : (
          <ProjectVisual src={project.cover} alt={project.coverAlt} presentation={project.presentation} sizes={sizes} priority={priority} placeholderLabel={t("noCover")} className="absolute inset-0" />
        )}
      </div>
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-5 md:px-3">
        <p className="font-mono text-xs uppercase tracking-[0.04em]">
          <span className="text-red-text">{String(index + 1).padStart(2, "0")} /</span> <span className="text-muted">{project.category?.name}</span>
        </p>
        <H className="mt-2 text-[1.4rem] font-bold leading-tight tracking-[-0.03em] md:text-[1.6rem]">
          <Link
            href={{ pathname: "/projets/[slug]", params: { slug: project.slug } }}
            className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-red"
          >
            {project.title}
          </Link>
        </H>
        {project.excerpt && <p className="mt-2 line-clamp-3 max-w-2xl text-[0.98rem] leading-relaxed text-muted">{project.excerpt}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-5">
          <ul className="flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 3).map((tech) => (
              <li key={tech} className="rounded-md border border-line px-2 py-0.5 font-mono text-xs text-graphite">{tech}</li>
            ))}
          </ul>
          <span aria-hidden className="flex items-center gap-2 text-[0.95rem] font-semibold text-red-text">
            {t("viewProject")} <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  );
}
