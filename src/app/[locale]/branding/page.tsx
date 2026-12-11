import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { resolveLocale } from "@/i18n/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs, PageIntro } from "@/components/ui/page-parts";
import { Gallery } from "@/components/public/lightbox";
import { ContactCta } from "@/components/sections/home-sections";
import { LogoMark } from "@/components/brand/logo";
import { Reveal } from "@/components/animation/reveal";
import { getSiteSettings } from "@/server/data/public/settings";
import { getBrandingProjects } from "@/server/data/public/projects";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.branding" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/branding", title: t("title"), description: t("description"), settings });
}

export default async function BrandingPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, tb, nav, projects, settings] = await Promise.all([
    getTranslations({ locale, namespace: "brandingPage" }),
    getTranslations({ locale, namespace: "brandingSection" }),
    getTranslations({ locale, namespace: "nav" }),
    getBrandingProjects(locale, 48),
    getSiteSettings(),
  ]);
  const kinds = tb.raw("kinds") as string[];
  const withCover = projects.filter((p) => p.cover);

  return (
    <>
      <div className="container-site pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <PageIntro number="01" label={t("label")} title={t("title")} intro={t("intro")} highlight={["identité", "identity"]}>
          <Breadcrumbs locale={locale} items={[{ label: nav("projects"), href: "/projets" }, { label: nav("branding") }]} />
        </PageIntro>
        <Reveal as="ul" className="flex flex-wrap gap-2 py-10" stagger={0.04}>
          {kinds.map((k) => (
            <li key={k} data-reveal className="border border-line px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-graphite">
              {k}
            </li>
          ))}
        </Reveal>
      </div>

      <section className="container-site pb-20 md:pb-28">
        {withCover.length ? (
          <Gallery
            variant="logos"
            tone="alternate"
            images={withCover.map((p, i) => ({
              url: p.cover!,
              alt: p.coverAlt,
              caption: (
                <div className={`flex items-center justify-between gap-4 border-t px-6 py-5 ${i % 2 === 1 ? "border-paper/15 text-paper" : "border-line"}`}>
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">{p.title}</h2>
                    {p.category && (
                      <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-red">{p.category.name}</p>
                    )}
                  </div>
                  <Link
                    href={{ pathname: "/projets/[slug]", params: { slug: p.slug } }}
                    className="group inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold hover:text-red"
                  >
                    {t("caseStudy")}
                    <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden />
                  </Link>
                </div>
              ),
            }))}
          />
        ) : (
          <div className="grid place-items-center gap-6 bg-ink px-8 py-24 text-center text-paper">
            <LogoMark className="size-20" />
            <p className="max-w-md text-paper/70">{tb("empty")}</p>
          </div>
        )}
      </section>

      <ContactCta locale={locale} settings={settings} />
    </>
  );
}
