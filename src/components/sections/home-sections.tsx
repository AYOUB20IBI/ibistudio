import { getTranslations } from "next-intl/server";
import { ArrowUpRight, Mail } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import { Cover } from "@/components/ui/media";
import { RevealText, Reveal } from "@/components/animation/reveal";
import { Magnetic, SectionNumber } from "@/components/animation/effects";
import { ProjectFeature, featureLayout } from "@/components/public/project-feature";
import { ServiceIcon } from "@/components/public/service-icon";
import { LogoMark } from "@/components/brand/logo";
import type { ProjectCard } from "@/server/data/public/projects";
import type { ServiceItem } from "@/server/data/public/services";
import type { TestimonialItem } from "@/server/data/public/content";
import type { SiteSettings } from "@/lib/validation/settings";
import { cn, whatsappLink } from "@/lib/utils";

/* ───────────── 03 — Selected projects ───────────── */

export async function SelectedProjects({ locale, projects }: { locale: Locale; projects: ProjectCard[] }) {
  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "projectsSection" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  return (
    <section aria-labelledby="projects-title" className="section-pad">
      <div className="container-site">
        <div className="mb-16 grid gap-8 md:mb-24 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionNumber value="03" label={t("label")} className="mb-8" />
            <RevealText as="h2" text={t("title")} highlight={["réalisations", "results"]} className="text-h2" />
          </div>
          <Reveal className="lg:col-span-4">
            <p data-reveal className="text-lead text-muted">{t("intro")}</p>
          </Reveal>
        </div>

        {projects.length ? (
          <div className="grid gap-x-8 gap-y-20 md:gap-y-28 lg:grid-cols-12">
            {projects.map((p, i) => (
              <ProjectFeature
                key={p.id}
                project={p}
                index={i}
                layout={featureLayout(i)}
                placeholder={tc("noCover")}
                viewLabel={tc("viewProject")}
              />
            ))}
          </div>
        ) : (
          <p className="ib-hatch px-8 py-16 text-center text-lead text-muted">{t("empty")}</p>
        )}

        <div className="mt-20 flex justify-center md:mt-28">
          <ButtonLink href="/projets" variant="dark">
            {t("cta")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 04 — Services ───────────── */

export async function ServicesSection({ locale, services }: { locale: Locale; services: ServiceItem[] }) {
  const t = await getTranslations({ locale, namespace: "servicesSection" });
  return (
    <section aria-labelledby="services-title" className="section-pad bg-mist">
      <div className="container-site">
        <div className="mb-16 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionNumber value="04" label={t("label")} className="mb-8" />
            <RevealText as="h2" text={t("title")} highlight={["solutions"]} className="text-h2" />
          </div>
          <Reveal className="lg:col-span-4">
            <p data-reveal className="text-lead text-muted">{t("intro")}</p>
          </Reveal>
        </div>
        <ServiceRows services={services} detailsLabel={t("details")} />
        <div className="mt-14 flex flex-wrap gap-4">
          <ButtonLink href="/services" variant="dark">{t("all")}</ButtonLink>
          <ButtonLink href="/devis" variant="outline">{t("quote")}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function ServiceRows({ services, detailsLabel }: { services: ServiceItem[]; detailsLabel: string }) {
  return (
    <Reveal as="ol" className="border-t border-ink" stagger={0.05}>
      {services.map((s, i) => (
        <li key={s.id} data-reveal className="border-b border-ink/15">
          <Link
            href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}
            className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-2 overflow-hidden py-7 md:grid-cols-[4rem_auto_1fr_auto] md:gap-x-8 md:py-9"
            aria-label={`${s.title} — ${detailsLabel}`}
          >
            <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-700 ease-out-expo group-hover:scale-y-100 group-focus-visible:scale-y-100" />
            <span className="relative font-mono text-sm text-red">{String(i + 1).padStart(2, "0")}</span>
            <ServiceIcon name={s.icon} className="relative hidden size-8 text-ink transition-colors duration-500 group-hover:text-red md:block" />
            <span className="relative">
              <span className="block font-display text-[clamp(1.35rem,1rem+1.5vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em] transition-[color,transform] duration-500 ease-out-expo group-hover:translate-x-2 group-hover:text-paper">
                {s.title}
              </span>
              <span className="mt-1 block max-w-2xl text-[0.98rem] text-muted transition-colors duration-500 group-hover:text-paper/70">
                {s.shortDescription}
              </span>
            </span>
            <span className="relative inline-flex size-12 items-center justify-center border border-ink/20 transition-all duration-500 group-hover:border-red group-hover:bg-red group-hover:text-paper">
              <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
            </span>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}

/* ───────────── 05 — Logos & Branding ───────────── */

export async function BrandingSection({ locale, projects }: { locale: Locale; projects: ProjectCard[] }) {
  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "brandingSection" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const kinds = t.raw("kinds") as string[];
  const shown = projects.slice(0, 4);
  return (
    <section aria-labelledby="branding-title" className="section-pad bg-ink text-paper">
      <div className="container-site">
        <div className="mb-16 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionNumber value="05" label={t("label")} className="mb-8" dark />
            <RevealText as="h2" text={t("title")} highlight={["identités", "identities"]} className="text-h2" />
          </div>
          <Reveal className="lg:col-span-5">
            <p data-reveal className="text-lead text-paper/70">{t("intro")}</p>
          </Reveal>
        </div>

        <Reveal as="ul" className="mb-16 flex flex-wrap gap-2" stagger={0.04}>
          {kinds.map((k) => (
            <li key={k} data-reveal className="border border-paper/20 px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-paper/80">
              {k}
            </li>
          ))}
        </Reveal>

        {shown.length ? (
          <div className="grid gap-px bg-paper/15 sm:grid-cols-2">
            {shown.map((p, i) => (
              <Link
                key={p.id}
                href={{ pathname: "/projets/[slug]", params: { slug: p.slug } }}
                className={cn("group relative block overflow-hidden", i % 3 === 0 ? "bg-paper" : "bg-ink")}
              >
                <Cover
                  src={p.cover}
                  alt={p.coverAlt}
                  sizes="(min-width:640px) 45vw, 100vw"
                  placeholderLabel={tc("noCover")}
                  className="aspect-square bg-transparent"
                  imgClassName="object-contain p-10 transition-transform duration-700 ease-out-expo group-hover:scale-105 md:p-16"
                />
                <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-red px-5 py-4 font-display font-semibold text-paper transition-transform duration-500 ease-out-expo group-hover:translate-y-0 group-focus-visible:translate-y-0">
                  {p.title}
                  <ArrowUpRight className="size-5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid place-items-center gap-6 border border-paper/15 px-8 py-20 text-center">
            <LogoMark className="size-20" />
            <p className="max-w-md text-paper/70">{t("empty")}</p>
          </div>
        )}

        <div className="mt-14">
          <ButtonLink href="/branding" variant="light">{t("cta")}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 06 — Why IBISTUDIO ───────────── */

const WHY_KEYS = ["custom", "detail", "performance", "communication", "modern", "support"] as const;

export async function WhySection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "why" });
  return (
    <section aria-labelledby="why-title" className="section-pad">
      <div className="container-site grid gap-16 lg:grid-cols-12">
        <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <SectionNumber value="06" label={t("label")} className="mb-8" />
          <RevealText as="h2" text={t("title")} highlight={["prestataire.", "provider."]} className="text-h2" />
          <Reveal>
            <p data-reveal className="mt-8 max-w-md text-lead text-muted">{t("intro")}</p>
          </Reveal>
        </div>
        <Reveal as="ul" className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:col-span-7" stagger={0.07}>
          {WHY_KEYS.map((key, i) => (
            <li key={key} data-reveal className="group relative bg-paper p-8 transition-colors duration-500 hover:bg-ink md:p-10">
              <span className="font-mono text-xs text-red">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-10 text-[1.5rem] leading-tight tracking-[-0.02em] transition-colors group-hover:text-paper">
                {t(`items.${key}.title`)}
              </h3>
              <p className="mt-3 text-muted transition-colors group-hover:text-paper/70">{t(`items.${key}.text`)}</p>
              <span aria-hidden className="absolute left-0 top-0 h-[3px] w-0 bg-red transition-[width] duration-700 ease-out-expo group-hover:w-full" />
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── 08 — Testimonials (hidden when empty) ───────────── */

export async function TestimonialsSection({ locale, items }: { locale: Locale; items: TestimonialItem[] }) {
  if (!items.length) return null;
  const t = await getTranslations({ locale, namespace: "testimonials" });
  return (
    <section aria-labelledby="testimonials-title" className="section-pad bg-mist">
      <div className="container-site">
        <SectionNumber value="08" label={t("label")} className="mb-8" />
        <RevealText as="h2" text={t("title")} className="text-h2 mb-16" />
        <Reveal className="grid gap-px border border-line bg-line md:grid-cols-2" stagger={0.08}>
          {items.map((item) => (
            <figure key={item.id} data-reveal className="flex flex-col justify-between gap-10 bg-paper p-8 md:p-12">
              <blockquote className="font-display text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] leading-snug tracking-[-0.02em]">
                <span aria-hidden className="mb-4 block font-display text-6xl leading-none text-red">“</span>
                {item.content}
              </blockquote>
              <figcaption className="flex items-center gap-4 border-t border-line pt-6">
                {item.avatarUrl && (
                  <Cover src={item.avatarUrl} alt="" sizes="48px" placeholderLabel="" className="size-12 shrink-0 rounded-full" />
                )}
                <span>
                  <span className="block font-semibold">{item.authorName}</span>
                  <span className="block text-sm text-muted">
                    {[item.authorRole, item.company].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── 10 — Contact CTA ───────────── */

export async function ContactCta({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const t = await getTranslations({ locale, namespace: "cta" });
  const wa = whatsappLink(settings.whatsapp, t("whatsappText"));
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-red text-paper">
      <div aria-hidden className="pointer-events-none absolute -right-[10%] top-1/2 hidden w-[42rem] -translate-y-1/2 opacity-[0.12] lg:block">
        <LogoMark inverted className="size-full" />
      </div>
      <div className="container-site relative py-24 md:py-36">
        <SectionNumber value="10" label={t("label")} className="mb-10 [&_[data-num]]:!text-paper" dark />
        <h2 id="cta-title" className="text-display">
          <RevealText as="span" text={t("line1")} className="block" />
          <RevealText as="span" text={t("line2")} className="block text-ink" />
        </h2>
        <Reveal className="mt-14 flex flex-wrap items-center gap-4" stagger={0.1}>
          <span data-reveal>
            <Magnetic>
              <ButtonLink href="/devis" variant="dark" className="min-h-14 px-8 text-lg">
                {t("quote")}
              </ButtonLink>
            </Magnetic>
          </span>
          {wa && (
            <span data-reveal>
              <ButtonAnchor href={wa} target="_blank" rel="noopener noreferrer" variant="outline-light" arrow={false}>
                <span className="inline-flex items-center gap-3">
                  <SiWhatsapp className="size-5" aria-hidden /> {t("whatsapp")}
                </span>
              </ButtonAnchor>
            </span>
          )}
          {settings.email && (
            <span data-reveal>
              <ButtonAnchor href={`mailto:${settings.email}`} variant="outline-light" arrow={false}>
                <span className="inline-flex items-center gap-3">
                  <Mail className="size-5" aria-hidden /> {settings.email}
                </span>
              </ButtonAnchor>
            </span>
          )}
        </Reveal>
      </div>
    </section>
  );
}
