"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, hasNavigated, riseLines, useMotion, whenUncovered } from "./gsap";

type RevealProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Animate descendants marked with [data-reveal] in sequence. */
  stagger?: number;
  y?: number;
  delay?: number;
  id?: string;
};

/** Fade + rise on scroll. Content already on screen stays put, and nothing is hidden without JavaScript. */
export function Reveal({ children, className, as: Tag = "div", stagger = 0.07, y = 32, delay = 0, id }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useMotion(({ isDesktop }) => {
    const root = ref.current;
    if (!root || root.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
    gsap.from(items.length ? Array.from(items) : [root], {
      y: isDesktop ? y : y / 2,
      autoAlpha: 0,
      duration: 0.9,
      delay,
      stagger,
      clearProps: "transform,opacity,visibility",
      scrollTrigger: { trigger: root, start: "top 88%", once: true },
    });
  }, ref, [], { near: true });
  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}

type SplitHeadingProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  id?: string;
  /** Page titles: animate only after an in-app navigation, so the first paint is never delayed. */
  immediate?: boolean;
};

/** Heading whose lines rise from a mask (GSAP SplitText). */
export function SplitHeading({ children, className, as: Tag = "h2", id, immediate = false }: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  useMotion(() => {
    const el = ref.current;
    if (!el) return;
    if (immediate) {
      if (!hasNavigated()) return;
      return whenUncovered(() => {
        const split = riseLines(el);
        return () => split.revert();
      });
    }
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    const split = riseLines(el, { scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    return () => split.revert();
  }, ref, [], { near: !immediate });
  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
