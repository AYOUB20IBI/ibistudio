"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap, useMotion } from "@/components/animation/gsap";
import { SectionNumber } from "@/components/animation/effects";
import { RevealText } from "@/components/animation/reveal";

const STEPS = ["discovery", "design", "development", "delivery"] as const;

/** Four-step process with a scroll-linked progress rail. Fully readable without JS. */
export function ProcessSection() {
  const t = useTranslations("process");
  const ref = useRef<HTMLElement>(null);

  useMotion(({ isDesktop }) => {
    const root = ref.current;
    if (!root) return;
    const rail = root.querySelector("[data-rail]");
    const steps = root.querySelectorAll<HTMLElement>("[data-step]");
    gsap.fromTo(
      rail,
      { scaleX: isDesktop ? 0 : 1, scaleY: isDesktop ? 1 : 0 },
      {
        scaleX: 1,
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: root.querySelector("[data-steps]"), start: "top 75%", end: "bottom 60%", scrub: 0.6 },
      },
    );
    steps.forEach((step) => {
      gsap.from(step.querySelectorAll("[data-step-part]"), {
        y: 30,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.9,
        scrollTrigger: { trigger: step, start: "top 82%", once: true },
      });
      gsap.fromTo(
        step.querySelector("[data-dot]"),
        { backgroundColor: "#E5E5E5", scale: 0.6 },
        {
          backgroundColor: "#F50008",
          scale: 1,
          duration: 0.4,
          scrollTrigger: { trigger: step, start: "top 65%", toggleActions: "play none none reverse" },
        },
      );
    });
  }, ref);

  return (
    <section ref={ref} aria-labelledby="process-title" className="section-pad border-t border-line">
      <div className="container-site">
        <SectionNumber value="07" label={t("label")} className="mb-8" />
        <RevealText as="h2" text={t("title")} className="text-h2 max-w-4xl" highlight={["quatre", "four-step"]} />

        <div data-steps className="relative mt-20">
          {/* Rail: vertical on mobile, horizontal on desktop */}
          <div aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-line lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:h-px lg:w-auto">
            <div data-rail className="size-full origin-top bg-red lg:origin-left" />
          </div>
          <ol className="grid gap-14 lg:grid-cols-4 lg:gap-10">
            {STEPS.map((key, i) => (
              <li key={key} data-step className="relative pl-12 lg:pl-0 lg:pt-14">
                <span data-dot aria-hidden className="absolute left-0 top-1 size-[15px] bg-red lg:top-0" />
                <span data-step-part className="block font-mono text-sm text-red">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 data-step-part className="mt-3 text-h3">
                  {t(`steps.${key}.title`)}
                </h3>
                <p data-step-part className="mt-3 max-w-xs text-muted">
                  {t(`steps.${key}.text`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
