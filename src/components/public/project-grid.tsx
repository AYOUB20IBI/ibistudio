"use client";

import { useRef, type ReactNode } from "react";
import { gsap, hasNavigated, useMotion, whenUncovered } from "@/components/animation/gsap";

/** Re-animates the grid whenever the active filter/page changes. */
export function AnimatedGrid({ children, filterKey, className }: { children: ReactNode; filterKey: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  useMotion(
    () => {
      // First paint shows the server HTML as is.
      if (!hasNavigated() && !changed.current) {
        changed.current = true;
        return;
      }
      const items = ref.current?.querySelectorAll(":scope > *");
      if (!items?.length) return;
      return whenUncovered(() => {
        const tween = gsap.from(items, { y: 28, opacity: 0, duration: 0.7, stagger: 0.07, clearProps: "all" });
        return () => void tween.revert();
      });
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
