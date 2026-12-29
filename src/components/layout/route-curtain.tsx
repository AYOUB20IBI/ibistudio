"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap, INTRO_REVEAL_EVENT, introIsCovering, prefersReducedMotion, ROUTE_COVER_CLASS } from "@/components/animation/gsap";
import { Curtain, type CurtainText } from "@/components/intro/curtain";
import { letterStagger, openCurtain } from "@/components/intro/open-curtain";

const ID = "ib-route";
/** The page is shown again after this long even if the next one has not arrived. */
const MAX_WAIT_MS = 5000;

/** The internal page a plain click leads to, or null when the browser should handle it. */
function destination(e: MouseEvent): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const link = (e.target as Element | null)?.closest?.("a");
  if (!link?.href || (link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return null;
  if (/^\/(admin|api)(\/|$)|\.\w+$/.test(url.pathname)) return null;
  return url.pathname + url.search + url.hash;
}

/**
 * Transition between pages: the black panels close behind the red bands, the
 * route changes while nothing is visible, then the curtain opens on the new
 * page. Without JavaScript or with reduced motion, links work normally.
 */
export function RouteCurtain(text: CurtainText) {
  const router = useRouter();
  const pathname = usePathname();
  const arrived = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  // Mounted once the page is idle, so it never weighs on the first load.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mount = () => setReady(true);
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(mount, 1200);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(mount, { timeout: 3000 });
    return () => cancelIdleCallback(idle);
  }, []);

  useEffect(() => {
    arrived.current?.();
  }, [pathname]);

  useEffect(() => {
    if (!ready) return;
    const root = document.getElementById(ID);
    if (!root) return;
    const html = document.documentElement;
    const $ = (sel: string) => root.querySelectorAll<HTMLElement>(sel);
    let running: gsap.core.Timeline | null = null;
    let next = "";
    let timers: number[] = [];

    const reset = () => {
      running?.kill();
      running = null;
      timers.forEach(clearTimeout);
      timers = [];
      arrived.current = null;
      html.classList.remove(ROUTE_COVER_CLASS);
      gsap.set([root, ...$("[data-intro-bands], [data-intro-edge], [data-intro-word], [data-intro-after], [data-intro-ui], [data-letter]")], { clearProps: "transform,opacity" });
      root.style.display = "";
      root.style.pointerEvents = "";
    };

    const cover = () => {
      const count = $("[data-intro-count]")[0];
      const progress = { value: 0 };
      const paint = () => {
        count.textContent = `${String(Math.round(progress.value)).padStart(3, "0")}%`;
        gsap.set($("[data-intro-bar]"), { scaleX: progress.value / 100 });
      };
      let pushed = false;
      let closed = false;
      let here = false;
      let opening = false;

      const open = () => {
        if (opening || !closed || !here) return;
        opening = true;
        gsap.to(progress, { value: 100, duration: 0.18, ease: "none", overwrite: true, onUpdate: paint });
        gsap.set($("[data-intro-after]"), { opacity: 1 });
        running = openCurtain(root, () => (root.style.pointerEvents = "none"), reset);
        // The page's own entrances start as the white sheet fades.
        running.call(
          () => {
            html.classList.remove(ROUTE_COVER_CLASS);
            window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
          },
          undefined,
          0.55,
        );
        running.timeScale(1.25).delay(0.16).restart(true);
      };
      const push = () => {
        if (pushed) return;
        pushed = true;
        closed = true;
        html.classList.add(ROUTE_COVER_CLASS);
        arrived.current = () => {
          here = true;
          open();
        };
        router.push(next);
        timers.push(window.setTimeout(() => arrived.current?.(), MAX_WAIT_MS));
      };

      root.style.display = "block";
      paint();
      gsap.set(root, { "--l": -18, "--r": 116 });
      gsap.set($("[data-intro-after]"), { opacity: 0 });
      running = gsap
        .timeline()
        .to(root, { "--l": 48, "--r": 48, duration: 0.55, ease: "power3.inOut" }, 0)
        .fromTo($("[data-intro-bands]"), { xPercent: 85 }, { xPercent: 0, duration: 0.55, ease: "power3.inOut" }, 0)
        .from($("[data-letter]"), { yPercent: 115, duration: 0.42, stagger: letterStagger(0.035) }, 0.18)
        .from($("[data-intro-ui]"), { opacity: 0, duration: 0.25, ease: "power1.out" }, 0.25)
        .to(progress, { value: 76, duration: 0.6, ease: "power1.inOut", onUpdate: paint }, 0.05)
        // The panels have met: change the page while the letters settle.
        .call(push, undefined, 0.56);
      // Animation frames stop in a hidden tab: the link must still work.
      timers.push(window.setTimeout(push, 1500));
    };

    const onClick = (e: MouseEvent) => {
      const to = destination(e);
      if (!to || introIsCovering()) return;
      e.preventDefault(); // next/link then leaves the navigation to us
      next = to;
      if (running) reset();
      cover();
    };
    // Back and forward are never held up.
    const onPop = () => running && reset();

    window.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      reset();
    };
  }, [ready, router]);

  return ready ? <Curtain id={ID} blank {...text} /> : null;
}
