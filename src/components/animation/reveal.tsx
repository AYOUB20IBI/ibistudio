"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useMotion } from "./gsap";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Animate direct children marked with [data-reveal] in sequence. */
  stagger?: number;
  y?: number;
  delay?: number;
};

/** Fade + rise on scroll. Content is fully visible without JavaScript. */
export function Reveal({ children, className, as: Tag = "div", stagger = 0.08, y = 40, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useMotion(({ isDesktop }) => {
    const root = ref.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
    const targets = items.length ? Array.from(items) : [root];
    gsap.from(targets, {
      y: isDesktop ? y : y / 2,
      autoAlpha: 0,
      duration: 1,
      delay,
      stagger,
      scrollTrigger: { trigger: root, start: "top 85%", once: true },
    });
  }, ref);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

type RevealTextProps = {
  text: string;
  className?: string;
  as?: ElementType;
  /** Words (exact match, punctuation stripped) rendered in brand red. */
  highlight?: string[];
  immediate?: boolean;
};

/** Word-by-word masked rise. Splitting is done at render time (no layout shift). */
export function RevealText({ text, className, as: Tag = "h2", highlight = [], immediate = false }: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(/\s+/).filter(Boolean);
  const hl = new Set(highlight.map((w) => w.toLowerCase()));
  useMotion(() => {
    const inner = ref.current?.querySelectorAll<HTMLElement>("[data-word]");
    if (!inner?.length) return;
    gsap.from(inner, {
      yPercent: 110,
      duration: 1.1,
      stagger: 0.045,
      scrollTrigger: immediate ? undefined : { trigger: ref.current, start: "top 88%", once: true },
    });
  }, ref);
  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-top">
          <span
            data-word
            className={cn("inline-block", hl.has(word.replace(/[.,!?;:’']/g, "").toLowerCase()) && "text-red")}
          >
            {word}
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
