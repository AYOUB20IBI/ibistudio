"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import type { RefObject } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.1 });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Fired by the intro and the page transitions when the curtain starts to open. */
export const INTRO_REVEAL_EVENT = "ib:reveal";

/** Class on <html> while a page transition hides the page. */
export const ROUTE_COVER_CLASS = "route-cover";

/** True while the intro or a page transition hides the page. */
export const introIsCovering = () =>
  document.documentElement.classList.contains(ROUTE_COVER_CLASS) ||
  (document.documentElement.classList.contains("intro") && !document.documentElement.classList.contains("intro-open"));

/** Runs an entrance now, or as soon as the screen covering the page starts to open. */
export function whenUncovered(run: () => void | (() => void)) {
  if (!introIsCovering()) return run();
  let cleanup: void | (() => void);
  const play = () => {
    cleanup = run();
  };
  window.addEventListener(INTRO_REVEAL_EVENT, play, { once: true });
  return () => {
    window.removeEventListener(INTRO_REVEAL_EVENT, play);
    cleanup?.();
  };
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let navigated = false;
/** True once the visitor has moved to another route without a page load. */
export const hasNavigated = () => navigated;
export const markNavigated = () => {
  navigated = true;
};

const DESKTOP = "(min-width: 1024px) and (pointer: fine)";

type MotionContext = { isDesktop: boolean };

/** Calls `run` once, when `el` comes within about a screen of the viewport. */
function whenNear(el: Element | null, run: () => void) {
  if (!el) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      run();
    },
    { rootMargin: "0px 0px 100% 0px" },
  );
  observer.observe(el);
  return () => observer.disconnect();
}

/**
 * Runs GSAP setup only when the visitor accepts motion. Everything created
 * inside is scoped to `scope` and reverted on unmount (no duplicate triggers).
 * Mobile gets lighter variants through `isDesktop`. Entrances read it once, so
 * resizing or rotating never replays them; scroll-linked effects pass
 * `responsive` to be rebuilt when the layout changes. With `near`, setup waits
 * until the element is about a screen away, which keeps page start-up light.
 */
export function useMotion(
  setup: (ctx: MotionContext) => void | (() => void),
  scope: RefObject<HTMLElement | null>,
  dependencies: unknown[] = [],
  { responsive = false, near = false }: { responsive?: boolean; near?: boolean } = {},
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const motion = "(prefers-reduced-motion: no-preference)";
      if (responsive) {
        mm.add(
          { motion, desktop: DESKTOP },
          (context) => {
            const conditions = context.conditions as { motion: boolean; desktop: boolean };
            if (!conditions.motion) return;
            const run = () => setup({ isDesktop: conditions.desktop });
            return near ? whenNear(scope.current, () => context.add(run)) : run();
          },
          scope,
        );
      } else {
        mm.add(
          motion,
          (context) => {
            const run = () => setup({ isDesktop: window.matchMedia(DESKTOP).matches });
            return near ? whenNear(scope.current, () => context.add(run)) : run();
          },
          scope,
        );
      }
      return () => mm.revert();
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}

/** Splits an element into masked lines and raises them. Restores the original markup when done. */
export function riseLines(el: HTMLElement, vars: gsap.TweenVars = {}) {
  return SplitText.create(el, {
    type: "lines",
    mask: "lines",
    linesClass: "ib-line",
    autoSplit: true,
    // Reading order and text stay in the DOM, so no aria-label duplicate is needed.
    aria: "none",
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 112,
        duration: 1.1,
        stagger: 0.09,
        ...vars,
        onComplete: () => self.revert(),
      });
    },
  });
}
