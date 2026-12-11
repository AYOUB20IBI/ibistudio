"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { RefObject } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.1 });
}

export { gsap, ScrollTrigger, useGSAP };

type MotionContext = { isDesktop: boolean };

/**
 * Runs GSAP setup only when the visitor accepts motion. Everything created
 * inside is scoped to `scope` and reverted on unmount (no duplicate triggers).
 * Mobile gets lighter variants through `isDesktop`.
 */
export function useMotion(
  setup: (ctx: MotionContext) => void | (() => void),
  scope: RefObject<HTMLElement | null>,
  dependencies: unknown[] = [],
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px) and (pointer: fine)",
        },
        (context) => {
          const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;
          return setup({ isDesktop: desktop });
        },
        scope,
      );
      return () => mm.revert();
    },
    { scope, dependencies },
  );
}
