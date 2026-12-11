import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { resolveLocale } from "@/i18n/server";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs } from "@/components/ui/page-parts";
import { ButtonAnchor } from "@/components/ui/button";
import { ProjectVisual } from "@/components/ui/showcase";
import { ScrollPreview } from "@/components/public/scroll-preview";
import { Markdown } from "@/components/ui/markdown";
import { JsonLd } from "@/components/ui/json-ld";
import { ImageReveal } from "@/components/animation/effects";
import { RevealText, Reveal } from "@/components/animation/reveal";
import { Gallery } from "@/components/public/lightbox";
import { ProjectFeature } from "@/components/public/project-feature";
import { ContactCta } from "@/components/sections/home-sections";
import { getSiteSettings } from "@/server/data/public/settings";
import {
  getProjectBySlug,
  getProjectNeighbours,
  getPublishedProjectSlugs,
  type ProjectCard,
} from "@/server/data/public/projects";
import { buildMetadata, localizedUrl, truncate } from "@/lib/seo";
import { formatDate, safeExternalUrl } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };
type ProjectHref = { pathname: "/projets/[slug]"; params: { slug: string } };
const href = (slug: string): ProjectHref => ({ pathname: "/projets/[slug]", params: { slug } });

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const slugs = (await getPublishedProjectSlugs()).filter((s) => s.locale === params.locale);
  return slugs.length ? slugs.map((s) => ({ slug: s.slug })) : [{ slug: "__none__" }];
}

async function load(params: Props["params"]) {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const res = await getProjectBySlug(locale, slug);
  if (res.kind === "missing") notFound();
  if (res.kind === "redirect") permanentRedirect(getPathname({ locale, href: href(res.slug) }));
  return { locale, project: res.project };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, project } = await load(params);
  const settings = await getSiteSettings();
  const hrefs = Object.fromEntries(
    Object.entries(project.slugs).map(([l, s]) => [l, href(s!)]),
  ) as Partial<Record<Locale, ProjectHref>>;
  return buildMetadata({
    locale,
    href: href(project.slug),
    hrefs,
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.excerpt || truncate(project.description),
    image: project.cover,
    settings,
    type: "article",
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { locale, project } = await load(params);
  const [t, nav, tc, neighbours, settings] = await Promise.all([
    getTranslations({ locale, namespace: "projectsPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getProjectNeighbours(locale, project.id, project.categoryId),
    getSiteSettings(),
  ]);
  const website = safeExternalUrl(project.websiteUrl);
  const github = safeExternalUrl(project.githubUrl);
  const video = safeExternalUrl(project.videoUrl);

  const facts = [
    project.clientName && { label: t("client"), value: project.clientName },
    project.category && { label: t("category"), value: project.category.name },
    project.completedAt && { label: t("date"), value: formatDate(project.completedAt, locale, { day: undefined }) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article className="pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <div className="container-site">
        <Breadcrumbs locale={locale} items={[{ label: nav("projects"), href: "/projets" }, { label: project.title }]} />
        <header className="grid gap-10 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            {project.category && (
              <p className="mb-6 font-mono text-xs uppercase tracking-[0.14em] text-red">{project.category.name}</p>
            )}
            <RevealText as="h1" text={project.title} immediate className="text-h1" />
          </div>
          {project.excerpt && <p className="text-lead text-muted lg:col-span-4">{project.excerpt}</p>}
        </header>
      </div>

      <div className="container-site">
        <ImageReveal immediate className="aspect-[4/3] md:aspect-[16/9]">
          <ProjectVisual
            src={project.cover}
            alt={project.coverAlt}
            presentation={project.presentation}
            url={project.websiteUrl}
            tone={project.presentation === "web" ? "dark" : "light"}
            sizes="(min-width:1440px) 1300px, 100vw"
            priority
            placeholderLabel={tc("noCover")}
            className="absolute inset-0"
          />
        </ImageReveal>
      </div>

      <div className="container-site grid gap-14 py-16 md:py-24 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <dl className="divide-y divide-line border-y border-line">
            {facts.map((f) => (
              <div key={f.label} className="grid grid-cols-2 gap-4 py-4">
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted">{f.label}</dt>
                <dd className="font-medium">{f.value}</dd>
              </div>
            ))}
            {project.technologies.length > 0 && (
              <div className="py-4">
                <dt className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-muted">{t("technologies")}</dt>
                <dd className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="border border-line px-2.5 py-1 font-mono text-[0.72rem] uppercase tracking-[0.08em]">
                      {tech}
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {project.service && (
              <div className="grid grid-cols-2 gap-4 py-4">
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted">{t("service")}</dt>
                <dd>
                  <Link
                    href={{ pathname: "/services/[slug]", params: { slug: project.service.slug } }}
                    className="font-medium underline decoration-red underline-offset-4 hover:text-red"
                  >
                    {project.service.title}
                  </Link>
                </dd>
              </div>
            )}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            {website && (
              <ButtonAnchor href={website} target="_blank" rel="noopener noreferrer">
                {t("visit")}
              </ButtonAnchor>
            )}
            {github && (
              <ButtonAnchor href={github} target="_blank" rel="noopener noreferrer" variant="outline" arrow={false}>
                <span className="inline-flex items-center gap-2">
                  <SiGithub className="size-4" aria-hidden /> {t("code")}
                </span>
              </ButtonAnchor>
            )}
          </div>
        </aside>
        <Reveal className="lg:col-span-7 lg:col-start-6">
          <h2 data-reveal className="eyebrow mb-6">{t("about")}</h2>
          <div data-reveal>
            <Markdown source={project.description} className="prose-ib" />
          </div>
        </Reveal>
      </div>

      {video && (
        <section aria-labelledby="video-title" className="container-site pb-16 md:pb-24">
          <h2 id="video-title" className="eyebrow mb-6">{t("video")}</h2>
          <video src={video} controls preload="metadata" playsInline className="aspect-video w-full bg-ink" />
        </section>
      )}

      {project.images.length > 0 && project.presentation === "web" && (
        <section aria-labelledby="gallery-title" className="bg-ink py-16 text-paper md:py-24">
          <div className="container-site">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <h2 id="gallery-title" className="eyebrow text-paper/70">{t("fullPage")}</h2>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-paper/50">{t("scrollHint")}</p>
            </div>
            <div className="grid gap-10">
              {project.images.map((img) => (
                <ScrollPreview key={img.url} image={img} url={project.websiteUrl} />
              ))}
            </div>
          </div>
        </section>
      )}

      {project.images.length > 0 && project.presentation === "print" && (
        <section aria-labelledby="gallery-title" className="container-site pb-16 md:pb-24">
          <h2 id="gallery-title" className="eyebrow mb-8">{t("visuals")}</h2>
          <Gallery images={project.images} variant="masonry" />
        </section>
      )}

      <nav aria-label={`${t("prev")} / ${t("next")}`} className="border-y border-line">
        <div className="container-site grid md:grid-cols-2">
          <NeighbourLink project={neighbours.prev} label={t("prev")} dir="prev" />
          <NeighbourLink project={neighbours.next} label={t("next")} dir="next" />
        </div>
      </nav>

      {neighbours.related.length > 0 && (
        <section aria-labelledby="related-title" className="container-site py-16 md:py-24">
          <h2 id="related-title" className="text-h2 mb-14">{t("related")}</h2>
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
            {neighbours.related.map((p, i) => (
              <ProjectFeature key={p.id} project={p} index={i} placeholder={tc("noCover")} viewLabel={tc("viewProject")} />
            ))}
          </div>
        </section>
      )}

      <ContactCta locale={locale} settings={settings} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          headline: project.title,
          description: project.excerpt || truncate(project.description),
          url: localizedUrl(locale, href(project.slug)),
          ...(project.cover ? { image: project.cover } : {}),
          ...(project.completedAt ? { dateCreated: project.completedAt } : {}),
          dateModified: project.updatedAt.toISOString(),
          inLanguage: locale,
          keywords: project.technologies.join(", "),
          creator: { "@type": "Organization", name: settings.studioName, url: localizedUrl(locale, "/") },
        }}
      />
    </article>
  );
}

function NeighbourLink({ project, label, dir }: { project: ProjectCard | null; label: string; dir: "prev" | "next" }) {
  if (!project) return <span className="hidden md:block" />;
  const Icon = dir === "prev" ? ArrowLeft : ArrowRight;
  return (
    <Link
      href={href(project.slug)}
      className={`group flex flex-col gap-3 py-10 transition-colors hover:text-red md:py-14 ${dir === "next" ? "items-end text-right md:border-l md:border-line md:pl-10" : "md:pr-10"}`}
    >
      <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted">
        {dir === "prev" && <Icon className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />}
        {label}
        {dir === "next" && <Icon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />}
      </span>
      <span className="font-display text-[clamp(1.5rem,1.1rem+1.5vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em]">
        {project.title} <ArrowUpRight className="inline size-6 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
      </span>
    </Link>
  );
}
