"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, introIsCovering, markNavigated, useMotion } from "@/components/animation/gsap";

// The first render is server HTML that is already visible: only animate
// client-side navigations after it.
let initialRender = true;

/**
 * Wraps each page. Links are covered by <RouteCurtain>; back, forward and
 * language changes, which must feel instant, only get a short fade.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(() => {
    if (initialRender) {
      initialRender = false;
      return;
    }
    if (introIsCovering()) return;
    gsap.from(ref.current, { opacity: 0, duration: 0.4, ease: "power2.out", clearProps: "opacity" });
  }, ref);
  return (
    <div ref={ref}>
      <RouteMarker />
      {children}
    </div>
  );
}

/** Flags navigations before the page's own effects run (earlier siblings go first). */
function RouteMarker() {
  useLayoutEffect(() => {
    if (!initialRender) markNavigated();
  }, []);
  return null;
}
