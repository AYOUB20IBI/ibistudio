"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useMotion } from "@/components/animation/gsap";

/** Re-animates the grid whenever the active filter/page changes. */
export function AnimatedGrid({ children, filterKey, className }: { children: ReactNode; filterKey: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(
    () => {
      const items = ref.current?.querySelectorAll(":scope > *");
      if (!items?.length) return;
      gsap.from(items, { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" });
    },
    ref,
    [filterKey],
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
