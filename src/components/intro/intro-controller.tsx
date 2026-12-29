"use client";

import { useRef } from "react";
import { gsap, INTRO_REVEAL_EVENT, useGSAP } from "@/components/animation/gsap";

/** The intro never waits longer than this for assets. */
const MAX_WAIT_MS = 1600;

/**
 * Plays the intro when the boot script asked for it. The counter follows real
 * work (fonts, hero images, document), and any input skips to the page.
 */
export function IntroController() {
  const anchor = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const html = document.documentElement;
    const root = anchor.current?.closest<HTMLElement>("#ib-intro");
    if (!root || !html.classList.contains("intro")) return;
    // Tells the boot script's watchdog that the animation is running.
    html.dataset.introStarted = "";

    const $ = (sel: string) => root.querySelectorAll<HTMLElement>(sel);
    const count = $("[data-intro-count]")[0];
    const progress = { value: 0 };
    const paint = () => {
      count.textContent = `${String(Math.round(progress.value)).padStart(3, "0")}%`;
      gsap.set("[data-intro-bar]", { scaleX: progress.value / 100 });
    };

    const finish = () => {
      html.classList.remove("intro", "intro-open");
      delete html.dataset.introStarted;
      stopListening();
    };
    const open = () => {
      html.classList.add("intro-open");
      root.style.pointerEvents = "none";
      window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
    };

    const entrance = gsap
      .timeline()
      .from($("[data-letter]"), { yPercent: 115, duration: 0.75, stagger: { each: 0.035, from: "center" } }, 0)
      .from($("[data-band]"), { x: 90, duration: 0.8, stagger: 0.04, ease: "expo.out" }, 0)
      .from($("[data-intro-ui]"), { opacity: 0, duration: 0.35, ease: "power1.out" }, 0);

    const curtain = gsap
      .timeline({ paused: true, onComplete: finish })
      .call(open, undefined, 0.12)
      .to($("[data-intro-ui]"), { opacity: 0, duration: 0.22, ease: "power1.out" }, 0)
      .set($("[data-intro-edge]"), { opacity: 1 }, 0)
      .to($("[data-intro-word]"), { opacity: 0, duration: 0.12, ease: "none" }, 0.1)
      // The right half opens first, led by a thin edge…
      .to(root, { "--r": 116, duration: 0.85, ease: "power3.inOut" }, 0)
      .to($("[data-intro-edge]"), { xPercent: 70, duration: 0.85, ease: "power3.inOut" }, 0)
      // The black word clears before the headline settles underneath.
      .to($("[data-intro-after]"), { opacity: 0, duration: 0.22, ease: "none" }, 0.62)
      // …then the main bands carry the rest of the black away to the left.
      .to(root, { "--l": -18, duration: 0.95, ease: "power3.inOut" }, 0.4)
      .to($("[data-intro-bands]"), { xPercent: -85, duration: 0.95, ease: "power3.inOut" }, 0.4);

    // Real progress: fonts, above-the-fold images, document.
    let done = 0;
    let started = false;
    const images = Array.from(document.querySelectorAll<HTMLImageElement>("[data-hero-visual] img")).slice(0, 2);
    const tasks: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      ...images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))),
      entrance.then(() => undefined),
    ];
    const start = () => {
      if (started) return;
      started = true;
      gsap.to(progress, { value: 100, duration: 0.3, ease: "power2.out", overwrite: true, onUpdate: paint, onComplete: () => void curtain.play() });
    };
    tasks.forEach((task) =>
      task.then(() => {
        done += 1;
        if (done === tasks.length) start();
        else if (!started) gsap.to(progress, { value: (done / tasks.length) * 92, duration: 0.5, overwrite: true, onUpdate: paint });
      }),
    );
    const cap = window.setTimeout(start, MAX_WAIT_MS);

    const skip = () => {
      window.clearTimeout(cap);
      started = true;
      gsap.killTweensOf(progress);
      entrance.progress(1);
      curtain.timeScale(2.2).play();
      stopListening();
    };
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    function stopListening() {
      events.forEach((e) => window.removeEventListener(e, skip));
    }
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }));

    return () => {
      window.clearTimeout(cap);
      stopListening();
      // Leaving the page mid-intro (React also re-runs effects once in development).
      window.setTimeout(() => {
        if (!root.isConnected) finish();
      });
    };
  }, []);

  return <span ref={anchor} hidden />;
}
