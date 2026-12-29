import { Globe, LayoutDashboard, ShoppingBag, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CardFoot } from "@/components/ui/card-foot";
import { BrowserFrame, ProjectVisual } from "@/components/ui/showcase";
import type { ProjectCard } from "@/server/data/public/projects";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<string, LucideIcon> = { "e-commerce": ShoppingBag, "logiciel-de-gestion": LayoutDashboard };

/** Project card, same family as the service cards: screenshot on top, title, excerpt and stack, red bands at the foot. */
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
  const Icon = CATEGORY_ICONS[project.category?.key ?? ""] ?? Globe;
  // Checkerboard of light and black grounds: rows of two on the home page, of three in the listing.
  const dark = tall ? index % 4 === 1 || index % 4 === 2 : index % 2 === 1;
  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-[1.25rem] border border-line bg-paper transition-[border-color,box-shadow] duration-500 hover:border-ink hover:shadow-[0_24px_50px_-24px_rgb(8_8_8/0.35)]", className)}>
      <div className={cn("relative overflow-hidden", dark ? "bg-ink" : "bg-mist", tall ? "h-[clamp(15rem,27vw,27rem)]" : "aspect-[16/11]")}>
        {project.cover && project.presentation === "web" ? (
          <>
            <div className={cn("tech-grid absolute inset-0", dark && "[--grid-line:rgb(255_255_255/0.08)]")} aria-hidden />
            <div className="absolute left-1/2 top-[16%] w-[84%] max-w-[46rem] -translate-x-1/2 transition-transform duration-700 ease-out-expo group-hover:-translate-y-2 group-hover:scale-[1.03]">
              <BrowserFrame src={project.cover} alt={project.coverAlt} url={project.websiteUrl} sizes={sizes} priority={priority} />
            </div>
          </>
        ) : (
          <ProjectVisual src={project.cover} alt={project.coverAlt} presentation={project.presentation} sizes={sizes} priority={priority} placeholderLabel={t("noCover")} className="absolute inset-0" />
        )}
      </div>
      <div className="flex flex-1 flex-col px-6 pb-6 xl:px-7">
        <div className="flex items-end justify-between gap-3">
          <span aria-hidden className="relative -mt-7 grid size-14 shrink-0 place-items-center rounded-2xl border border-line bg-paper text-red-text transition-colors duration-300 group-hover:border-red-fill group-hover:bg-red-fill group-hover:text-paper">
            <Icon className="size-7" strokeWidth={1.5} />
          </span>
          {project.category && (
            <span className="translate-y-1 truncate rounded-md border border-line px-2 py-1 font-mono text-[0.6875rem] uppercase leading-tight tracking-[0.04em] text-muted">{project.category.name}</span>
          )}
        </div>
        <H className="mt-5 text-[1.5rem] font-bold leading-[1.15] tracking-[-0.03em] xl:text-[1.6rem] xl:leading-[1.15]">
          <Link
            href={{ pathname: "/projets/[slug]", params: { slug: project.slug } }}
            className="after:absolute after:inset-0 after:z-10 after:rounded-[1.2rem] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-[3px] focus-visible:after:outline-ink"
          >
            {project.title}
          </Link>
        </H>
        {project.excerpt && <p className="mt-2.5 line-clamp-3 max-w-2xl text-base leading-relaxed text-muted">{project.excerpt}</p>}
        {project.technologies.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
            {project.technologies.slice(0, 3).map((tech) => (
              <li key={tech} className="rounded-md border border-line px-2 py-0.5 font-mono text-xs text-graphite">{tech}</li>
            ))}
          </ul>
        )}
      </div>
      <CardFoot index={index} label={t("viewProject")} />
    </article>
  );
}
