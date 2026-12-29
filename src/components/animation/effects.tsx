"use client";

import { useRef, type ReactNode } from "react";
import { gsap, hasNavigated, ScrollTrigger, useGSAP, useMotion, whenUncovered } from "./gsap";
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
    // Already on screen: leave it visible rather than hiding it again.
    if (!el || (!immediate && el.getBoundingClientRect().top < window.innerHeight * 0.9)) return;
    if (immediate && !hasNavigated()) return;
    const media = el.querySelector("img, video, [data-media]");
    const from = direction === "up" ? "inset(100% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";
    const play = () => {
      const tl = gsap.timeline({
        delay,
        scrollTrigger: immediate ? undefined : { trigger: el, start: "top 85%", once: true },
      });
      tl.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
      if (zoom && media && isDesktop) tl.from(media, { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0.1);
      return () => void tl.revert();
    };
    return immediate ? whenUncovered(play) : play();
  }, ref);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {children}
    </div>
  );
}

/** Gives each direct child its own scroll speed (desktop only). */
export function ParallaxLayers({ children, className, amount = 7 }: { children: ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(({ isDesktop }) => {
    const root = ref.current;
    if (!isDesktop || !root) return;
    Array.from(root.children).forEach((el, i) => {
      gsap.fromTo(
        el,
        { yPercent: i * amount * 0.5 },
        { yPercent: -i * amount * 0.5, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } },
      );
    });
  }, ref, [], { responsive: true, near: true });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Magnetic hover for buttons, desktop + fine pointers only. */
export function Magnetic({ children, className, strength = 0.18 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useMotion(({ isDesktop }) => {
    const el = ref.current;
    if (!el || !isDesktop) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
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
