"use client";

import { useRef, type ReactNode } from "react";
import { gsap, INTRO_REVEAL_EVENT, introIsCovering, useMotion } from "@/components/animation/gsap";

/**
 * Hero entrance. It only hides anything while the intro covers the page, so a
 * visitor who does not see the intro gets the finished hero on first paint.
 */
export function HeroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  // Layers drift apart slightly while the hero scrolls away.
  useMotion(
    ({ isDesktop }) => {
      const root = ref.current;
      if (!root || !isDesktop) return;
      gsap.utils.toArray<HTMLElement>("[data-hero-item]", root).forEach((el) =>
        gsap.to(el, {
          yPercent: -Number(el.dataset.depth) / 4,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
        }),
      );
    },
    ref,
    [],
    { responsive: true },
  );

  useMotion(() => {
    const root = ref.current;
    if (!root || !introIsCovering()) return;
      const tl = gsap
        .timeline({ paused: true })
        .from("[data-hero-line]", { yPercent: 112, duration: 0.95, stagger: 0.09 }, 0.2)
        .from("[data-hero-fade]", { y: 18, opacity: 0, duration: 0.7, stagger: 0.07, clearProps: "all" }, 0.35)
        .from("[data-hero-item]", { y: 60, opacity: 0, duration: 0.95, stagger: 0.09 }, 0.05);
      const play = () => tl.play();
      window.addEventListener(INTRO_REVEAL_EVENT, play, { once: true });
      const fallback = window.setTimeout(play, 6000);
      return () => {
        window.removeEventListener(INTRO_REVEAL_EVENT, play);
        window.clearTimeout(fallback);
      };
  }, ref);

  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}
