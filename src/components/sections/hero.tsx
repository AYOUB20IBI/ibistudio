"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ProjectVisual } from "@/components/ui/showcase";
import { SmartImage } from "@/components/ui/media";
import { Magnetic } from "@/components/animation/effects";
import { gsap, useGSAP } from "@/components/animation/gsap";
import { IB_PATH_B, IB_PATH_I } from "@/components/brand/logo";
import type { HeroPost, ProjectCard } from "@/server/data/public/projects";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";

type Props = {
  previews: ProjectCard[];
  posts: HeroPost[];
  availability: string | null;
};

export function Hero({ previews, posts, availability }: Props) {
  const t = useTranslations("hero");
  const tc = useTranslations("common");
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const hidden = root.querySelectorAll<HTMLElement>("[data-hero-hidden]");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gsap.set(hidden, { visibility: "visible" });
        return;
      }
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.set(hidden, { visibility: "visible" })
        .from("[data-hero-label]", { autoAlpha: 0, y: 12, duration: 0.8 })
        .from("[data-hero-word]", { yPercent: 115, duration: 1.2, stagger: 0.06 }, 0.1)
        .from("[data-ib-square]", { scale: 0.6, autoAlpha: 0, transformOrigin: "50% 50%", duration: 1.2 }, 0.2)
        .from("[data-ib-letter]", { yPercent: 120, duration: 1.1, stagger: 0.12 }, 0.55)
        .from("[data-hero-copy]", { autoAlpha: 0, y: 24, duration: 1 }, 0.6)
        .from("[data-hero-cta]", { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.1 }, 0.75)
        .fromTo(
          "[data-hero-preview]",
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", stagger: 0.15 },
          0.5,
        )
        .from("[data-hero-meta]", { autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 1.1);

      if (desktop) {
        gsap.to("[data-hero-graphic]", {
          yPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-scroll-line]", { scaleY: 0, transformOrigin: "top", repeat: -1, yoyo: true, duration: 1.2, ease: "power2.inOut" });
      }
    },
    { scope: ref },
  );

  const titleParts: { text: string; red?: boolean }[] = [
    { text: t("titleStart") },
    { text: t("titleHighlight"), red: true },
    { text: t("titleMiddle") },
    { text: t("titleEnd"), red: true },
  ];
  const words = titleParts.flatMap((p) => p.text.split(" ").map((w) => ({ w, red: p.red })));

  return (
    <section ref={ref} className="relative overflow-hidden pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+4rem)]">
      {/* Fine editorial grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="container-site grid h-full grid-cols-4 lg:grid-cols-12">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className={i >= 4 ? "hidden border-l border-line/60 lg:block" : "border-l border-line/60"} />
          ))}
        </div>
      </div>

      <div className="container-site relative grid gap-14 pb-16 lg:grid-cols-12 lg:gap-8 lg:pb-24">
        <div className="lg:col-span-7 lg:pt-6">
          <div data-hero-hidden data-hero-label className="mb-8 flex flex-wrap items-center gap-4">
            <span className="eyebrow !text-ink">{t("label")}</span>
            {availability && (
              <span className="inline-flex items-center gap-2 border border-line bg-paper px-3 py-1.5 font-mono text-xs text-graphite">
                <span className="pulse-dot size-2 rounded-full bg-[#16a34a]" aria-hidden />
                {availability}
              </span>
            )}
          </div>

          <h1 data-hero-hidden className="font-display text-display font-semibold">
            {words.map(({ w, red }, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-top">
                <span data-hero-word className={red ? "inline-block text-red" : "inline-block"}>
                  {w}
                </span>
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h1>

          <p data-hero-hidden data-hero-copy className="mt-8 max-w-xl text-lead text-graphite">
            {t("description")}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <span data-hero-hidden data-hero-cta>
              <Magnetic>
                <ButtonLink href="/devis">{t("primary")}</ButtonLink>
              </Magnetic>
            </span>
            <span data-hero-hidden data-hero-cta>
              <ButtonLink href="/projets" variant="outline">
                {t("secondary")}
              </ButtonLink>
            </span>
          </div>
        </div>

        <div data-hero-graphic className="relative lg:col-span-5">
          <HeroGraphic previews={previews} posts={posts} placeholder={tc("noCover")} label={t("previews")} />
        </div>
      </div>

      <div className="container-site relative flex items-end justify-between border-t border-line py-6">
        <p data-hero-hidden data-hero-meta className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          {t("slogan")}
        </p>
        <a
          data-hero-hidden
          data-hero-meta
          href="#after-hero"
          className="group hidden items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-ink sm:flex"
        >
          {tc("scroll")}
          <span className="relative h-8 w-px overflow-hidden bg-line">
            <span data-scroll-line className="absolute inset-0 bg-red" />
          </span>
          <ArrowDown className="size-4 transition-transform group-hover:translate-y-1" aria-hidden />
        </a>
      </div>
      <span id="after-hero" />
    </section>
  );
}

function HeroGraphic({ previews, posts, placeholder, label }: { previews: ProjectCard[]; posts: HeroPost[]; placeholder: string; label: string }) {
  const [main, second] = previews;
  return (
    <div data-hero-hidden className="relative mx-auto aspect-[4/5] w-full max-w-[34rem]">
      {/* Design posts (falls back to the IB block when none are published) */}
      {posts.length ? (
        <PostStack posts={posts} />
      ) : (
        <div data-ib-square className="absolute right-0 top-0 aspect-square w-[62%] bg-red">
          <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
            <g fill="#fff">
              <path data-ib-letter d={IB_PATH_I} />
              <path data-ib-letter d={IB_PATH_B} fillRule="evenodd" />
            </g>
          </svg>
        </div>
      )}

      {/* Project previews */}
      <div aria-label={label} role="group">
        <Link
          href={main ? { pathname: "/projets/[slug]", params: { slug: main.slug } } : "/projets"}
          data-hero-preview
          className="group absolute bottom-[6%] left-0 block w-[72%] border-[6px] border-paper shadow-[0_30px_60px_-30px_rgba(8,8,8,0.45)]"
        >
          <ProjectVisual
            src={main?.cover ?? null}
            alt={main?.coverAlt ?? placeholder}
            presentation={main?.presentation ?? "web"}
            url={main?.websiteUrl}
            sizes="(min-width:1024px) 34vw, 75vw"
            priority
            placeholderLabel={main?.title ?? "Web · Mobile · Branding"}
            className="aspect-[4/3]"
            innerClassName="group-hover:scale-[1.03]"
          />
          {main && (
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-paper px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em]">
              <span className="truncate">{main.title}</span>
              <span className="text-red">01</span>
            </span>
          )}
        </Link>
        <div
          data-hero-preview
          className="absolute bottom-0 right-[4%] w-[40%] border-[6px] border-paper bg-ink shadow-[0_30px_60px_-30px_rgba(8,8,8,0.5)]"
        >
          <ProjectVisual
            src={second?.cover ?? null}
            alt={second?.coverAlt ?? placeholder}
            presentation={second?.presentation ?? "web"}
            url={second?.websiteUrl}
            tone="dark"
            sizes="(min-width:1024px) 20vw, 45vw"
            placeholderLabel={second?.title ?? "UI · UX"}
            className="aspect-[3/4]"
          />
        </div>
      </div>

      <span data-hero-meta aria-hidden className="absolute left-0 top-[6%] font-mono text-[0.7rem] uppercase leading-relaxed tracking-[0.14em] text-muted">
        Web
        <br />
        Mobile
        <br />
        Software
        <br />
        Branding
      </span>
    </div>
  );
}

/** Square social media posts cross-fading in a framed card; pauses on hover / focus. */
function PostStack({ posts }: { posts: HeroPost[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (posts.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % posts.length), 4500);
    return () => window.clearInterval(id);
  }, [posts.length, paused]);

  const current = posts[index];
  return (
    <div
      data-ib-square
      className="absolute right-0 top-0 w-[62%]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Link
        href={{ pathname: "/projets/[slug]", params: { slug: current.slug } }}
        className="group block border-[6px] border-paper bg-paper shadow-[0_30px_60px_-30px_rgba(8,8,8,0.5)]"
        aria-label={current.title}
      >
        <span className="relative block aspect-square overflow-hidden bg-mist">
          {posts.map((p, i) => (
            <SmartImage
              key={p.url}
              src={p.url}
              alt={i === index ? p.alt : ""}
              aria-hidden={i !== index}
              fill
              priority={i === 0}
              sizes="(min-width:1024px) 22vw, 60vw"
              className={cn(
                "object-cover transition-[opacity,transform] duration-1000 ease-out-expo",
                i === index ? "scale-100 opacity-100 group-hover:scale-[1.04]" : "scale-[1.06] opacity-0",
              )}
            />
          ))}
          <span className="absolute left-0 top-0 bg-red px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-paper">
            Design
          </span>
        </span>
        <span className="flex items-center justify-between gap-3 bg-paper px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em]">
          <span className="truncate">{current.title}</span>
          {posts.length > 1 && (
            <span className="flex shrink-0 gap-1" aria-hidden>
              {posts.map((p, i) => (
                <span key={p.url} className={cn("h-1 transition-all duration-500", i === index ? "w-5 bg-red" : "w-2 bg-line")} />
              ))}
            </span>
          )}
        </span>
      </Link>
    </div>
  );
}
