"use client";

import { useRef } from "react";
import { gsap, useMotion } from "@/components/animation/gsap";
import { Wordmark } from "@/components/brand/graphics";

/** Oversized wordmark whose letters rise as the footer comes into view. */
export function FooterWord() {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(() => {
    const letters = ref.current?.querySelectorAll("[data-letter]");
    if (!letters?.length) return;
    gsap.from(letters, {
      yPercent: 115,
      duration: 0.9,
      stagger: { each: 0.04, from: "center" },
      scrollTrigger: { trigger: ref.current, start: "top 96%", once: true },
    });
  }, ref, [], { near: true });
  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center overflow-hidden md:justify-end md:pr-[4vw]">
      <Wordmark letterAttr className="text-[22vw] text-paper md:text-[18.5vw]" />
    </div>
  );
}
