"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, markNavigated, useMotion } from "@/components/animation/gsap";

// The first render is server HTML that is already visible: only animate
// client-side navigations after it.
let initialRender = true;

/** Route change: two red diagonal bands cross the screen while the new page fades in. Never blocks input. */
export function PageTransition({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const bands = useRef<HTMLDivElement>(null);
  useMotion(() => {
    if (initialRender) {
      initialRender = false;
      return;
    }
    const sweep = bands.current;
    if (!sweep || !content.current) return;
    gsap
      .timeline()
      .set(sweep, { display: "block" })
      .fromTo(sweep.children, { xPercent: 160 }, { xPercent: -260, duration: 0.85, stagger: 0.07, ease: "power3.inOut" }, 0)
      .from(content.current, { opacity: 0, duration: 0.5, ease: "power2.out", clearProps: "opacity" }, 0.12)
      .set(sweep, { display: "none" });
  }, ref);
  return (
    <div ref={ref}>
      <RouteMarker />
      <div ref={content}>{children}</div>
      <div ref={bands} aria-hidden className="pointer-events-none fixed inset-0 z-[70] hidden overflow-hidden">
        <span className="absolute -top-[10%] left-1/2 h-[120%] w-[22vw] -skew-x-[18deg] bg-red-dark" />
        <span className="absolute -top-[10%] left-1/2 h-[120%] w-[12vw] -skew-x-[18deg] bg-red" />
      </div>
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
