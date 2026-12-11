import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ProjectVisual } from "@/components/ui/showcase";
import { ImageReveal } from "@/components/animation/effects";
import { Reveal } from "@/components/animation/reveal";
import type { ProjectCard } from "@/server/data/public/projects";
import { cn } from "@/lib/utils";

type Layout = "wide" | "left" | "right" | "tall" | "card";

const LAYOUT: Record<Layout, { wrap: string; ratio: string; sizes: string }> = {
  wide: { wrap: "lg:col-span-12", ratio: "aspect-[4/3] md:aspect-[16/8]", sizes: "(min-width:1024px) 90vw, 100vw" },
  left: { wrap: "lg:col-span-7", ratio: "aspect-[4/3]", sizes: "(min-width:1024px) 55vw, 100vw" },
  right: { wrap: "lg:col-span-5 lg:mt-40", ratio: "aspect-[4/5]", sizes: "(min-width:1024px) 40vw, 100vw" },
  tall: { wrap: "lg:col-span-5", ratio: "aspect-[4/5]", sizes: "(min-width:1024px) 40vw, 100vw" },
  card: { wrap: "", ratio: "aspect-[4/3]", sizes: "(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" },
};

/** Editorial project block: large cover, mask reveal, hover zoom, animated arrow. */
export function ProjectFeature({
  project,
  index,
  layout = "card",
  placeholder,
  viewLabel,
}: {
  project: ProjectCard;
  index: number;
  layout?: Layout;
  placeholder: string;
  viewLabel: string;
}) {
  const cfg = LAYOUT[layout];
  return (
    <article className={cn("group relative", cfg.wrap)}>
      <Link
        href={{ pathname: "/projets/[slug]", params: { slug: project.slug } }}
        className="block"
        aria-label={`${viewLabel} — ${project.title}`}
      >
        <ImageReveal className={cfg.ratio}>
          <ProjectVisual
            src={project.cover}
            alt={project.coverAlt}
            presentation={project.presentation}
            url={project.websiteUrl}
            sizes={cfg.sizes}
            placeholderLabel={placeholder}
            className="absolute inset-0"
            innerClassName="group-hover:-translate-y-2 group-hover:scale-[1.02]"
          />
          <span className="absolute right-4 top-4 inline-flex size-14 translate-y-2 items-center justify-center bg-red text-paper opacity-0 transition-all duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 md:size-16">
            <ArrowUpRight className="size-6 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
          </span>
        </ImageReveal>
        <Reveal
          className={cn(
            "grid grid-cols-[auto_1fr] gap-x-4 gap-y-3",
            layout === "card" ? "mt-5" : "mt-6 md:gap-x-6",
            layout === "wide" && "lg:grid-cols-[auto_1fr_auto] lg:items-start lg:gap-x-10",
          )}
        >
          <span data-reveal className="pt-1.5 font-mono text-sm text-red">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div data-reveal className="min-w-0">
            <h3
              className={cn(
                "font-display font-semibold leading-[1.1] tracking-[-0.02em] text-balance transition-colors group-hover:text-red",
                layout === "card" ? "text-xl md:text-2xl" : layout === "wide" ? "text-h3" : "text-2xl md:text-[1.75rem]",
              )}
            >
              {project.title}
            </h3>
            {project.excerpt && <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-muted">{project.excerpt}</p>}
          </div>
          <div
            data-reveal
            className={cn("col-start-2 flex flex-wrap gap-2", layout === "wide" && "lg:col-start-3 lg:row-start-1 lg:max-w-xs lg:justify-end")}
          >
            {project.category && (
              <span className="border border-ink px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-[0.1em]">
                {project.category.name}
              </span>
            )}
            {project.technologies.slice(0, 3).map((t) => (
              <span key={t} className="border border-line px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {t}
              </span>
            ))}
          </div>
        </Reveal>
      </Link>
    </article>
  );
}

export function featureLayout(index: number): Layout {
  // 12 | 7 + 5 (offset) | 5 + 7 — alternating editorial rhythm.
  const pattern: Layout[] = ["wide", "left", "right", "tall", "left"];
  return pattern[index % pattern.length];
}
