"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useMotion } from "@/components/animation/gsap";

export function ProcessMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(({ isDesktop }) => {
    const root = ref.current;
    if (!root) return;
    const steps = gsap.utils.toArray<HTMLElement>("[data-step]", root);
    if (isDesktop) {
      // One continuous line: each segment starts where the previous one ends.
      const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 78%", end: "top 22%", scrub: 0.5 } });
      steps.forEach((s) => {
        tl.from(s.querySelector("[data-dot]"), { scale: 0, duration: 0.15, ease: "none" })
          .from(s.querySelector("[data-rail]"), { scaleX: 0, duration: 1, ease: "none" }, "<");
      });
    }
  }, ref, [], { responsive: true, near: true });

  useMotion(() => {
    gsap.utils.toArray<HTMLElement>("[data-step]", ref.current).forEach((s) => {
      gsap.from(s.querySelector("[data-step-visual]"), {
        yPercent: 35,
        opacity: 0,
        duration: 0.9,
        scrollTrigger: { trigger: s, start: "top 72%", once: true },
      });
    });
  }, ref, [], { near: true });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
