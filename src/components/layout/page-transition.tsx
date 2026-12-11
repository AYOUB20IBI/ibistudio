"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useMotion } from "@/components/animation/gsap";

// The very first render is server HTML that is already visible: only animate
// subsequent client-side navigations (no flash on initial load).
let initialRender = true;

/** Subtle fade/rise between routes. Never hides content when motion is reduced. */
export function PageTransition({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(() => {
    if (initialRender) {
      initialRender = false;
      return;
    }
    if (!ref.current) return;
    gsap.from(ref.current, { autoAlpha: 0, y: 16, duration: 0.7, ease: "power3.out", clearProps: "all" });
  }, ref);
  return <div ref={ref}>{children}</div>;
}
