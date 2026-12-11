"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, useMotion } from "./gsap";
import { cn } from "@/lib/utils";

/** Clip-path mask reveal with a slight de-zoom of the inner media. */
export function ImageReveal({
  children,
  className,
  direction = "up",
  immediate = false,
  delay = 0,
  zoom = true,
}: {
  children: ReactNode;
  className?: string;
  direction?: "up" | "left";
  immediate?: boolean;
  delay?: number;
  /** Zoom the media in while revealing. Off for artwork that must never be cropped. */
  zoom?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(({ isDesktop }) => {
    const el = ref.current;
    if (!el) return;
    const media = el.querySelector("img, video, [data-media]");
    const from = direction === "up" ? "inset(100% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";
    const tl = gsap.timeline({
      delay,
      scrollTrigger: immediate ? undefined : { trigger: el, start: "top 85%", once: true },
    });
    tl.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
    if (zoom && media && isDesktop) tl.from(media, { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0.1);
  }, ref);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {children}
    </div>
  );
}

/** Subtle scroll parallax on the first media child (desktop only). */
export function Parallax({ children, className, amount = 12 }: { children: ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(({ isDesktop }) => {
    if (!isDesktop || !ref.current) return;
    const target = ref.current.firstElementChild;
    if (!target) return;
    gsap.fromTo(
      target,
      { yPercent: -amount / 2, scale: 1 + amount / 100 },
      {
        yPercent: amount / 2,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  }, ref);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {children}
    </div>
  );
}

/** Magnetic hover for buttons, desktop + fine pointers only. */
export function Magnetic({ children, className, strength = 0.3 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useMotion(({ isDesktop }) => {
    const el = ref.current;
    if (!el || !isDesktop) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, ref);
  return (
    <span ref={ref} className={cn("inline-block will-change-transform", className)}>
      {children}
    </span>
  );
}

/** Mono section number that slides in with a growing rule. */
export function SectionNumber({ value, label, className, dark = false }: { value: string; label: string; className?: string; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(() => {
    const el = ref.current;
    if (!el) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    tl.from(el.querySelector("[data-num]"), { yPercent: 100, duration: 0.9 })
      .from(el.querySelector("[data-rule]"), { scaleX: 0, transformOrigin: "left center", duration: 1.2 }, 0.1)
      .from(el.querySelector("[data-label]"), { autoAlpha: 0, x: -10, duration: 0.8 }, 0.3);
  }, ref);
  return (
    <div ref={ref} className={cn("flex items-center gap-4 font-mono text-[0.8125rem] uppercase tracking-[0.12em]", className)}>
      <span className="overflow-hidden">
        <span data-num className="inline-block text-red">
          {value}
        </span>
      </span>
      <span data-rule className={cn("h-px w-10 sm:w-16", dark ? "bg-paper/30" : "bg-ink/25")} />
      <span data-label className={dark ? "text-paper/70" : "text-muted"}>
        {label}
      </span>
    </div>
  );
}

/** Thin red reading-progress bar fixed under the header. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (!ref.current) return;
    const tween = gsap.fromTo(
      ref.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  });
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div ref={ref} className="h-full origin-left scale-x-0 bg-red" />
    </div>
  );
}

/** Recalculate triggers once fonts and images settle (avoids stale positions). */
export function ScrollTriggerRefresher() {
  useGSAP(() => {
    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts?.ready) document.fonts.ready.then(refresh).catch(() => undefined);
    window.addEventListener("load", refresh, { once: true });
    return () => window.removeEventListener("load", refresh);
  });
  return null;
}
