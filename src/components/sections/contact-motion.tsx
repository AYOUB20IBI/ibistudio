"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useMotion } from "@/components/animation/gsap";

/** The red bands slide into the seam as the section arrives. */
export function ContactMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(({ isDesktop }) => {
    const root = ref.current;
    if (!root || !isDesktop) return;
    gsap.from("[data-seam] polygon", {
      attr: { transform: "translate(24 -100)" },
      ease: "none",
      stagger: 0.06,
      scrollTrigger: { trigger: root, start: "top 90%", end: "top 30%", scrub: 0.4 },
    });
  }, ref, [], { responsive: true, near: true });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
