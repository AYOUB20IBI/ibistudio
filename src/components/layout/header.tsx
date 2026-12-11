"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/animation/effects";
import { gsap, useGSAP } from "@/components/animation/gsap";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";

type StaticPathname = Exclude<AppPathname, `${string}[slug]`>;

const NAV: { href: StaticPathname; key: "home" | "services" | "projects" | "studio" | "blog" }[] = [
  { href: "/", key: "home" },
  { href: "/services", key: "services" },
  { href: "/projets", key: "projects" },
  { href: "/studio", key: "studio" },
  { href: "/blog", key: "blog" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`) || (href === "/projets" && pathname === "/branding");
}

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  // Header state on scroll: written to a data attribute, no re-render per frame.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const onScroll = () => el.toggleAttribute("data-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sliding active indicator.
  useGSAP(
    () => {
      const nav = navRef.current;
      const bar = indicatorRef.current;
      if (!nav || !bar) return;
      const place = (target: HTMLElement | null, animate: boolean) => {
        if (!target) {
          gsap.to(bar, { autoAlpha: 0, duration: 0.3 });
          return;
        }
        const props = { x: target.offsetLeft, width: target.offsetWidth, autoAlpha: 1 };
        if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          gsap.to(bar, { ...props, duration: 0.6, ease: "expo.out" });
        } else gsap.set(bar, props);
      };
      const active = () => nav.querySelector<HTMLElement>('[aria-current="page"]');
      place(active(), true);
      const links = Array.from(nav.querySelectorAll<HTMLElement>("a"));
      const enter = (e: Event) => place(e.currentTarget as HTMLElement, true);
      const leave = () => place(active(), true);
      links.forEach((l) => {
        l.addEventListener("pointerenter", enter);
        l.addEventListener("focus", enter);
      });
      nav.addEventListener("pointerleave", leave);
      nav.addEventListener("focusout", leave);
      const onResize = () => place(active(), false);
      window.addEventListener("resize", onResize);
      return () => {
        links.forEach((l) => {
          l.removeEventListener("pointerenter", enter);
          l.removeEventListener("focus", enter);
        });
        nav.removeEventListener("pointerleave", leave);
        nav.removeEventListener("focusout", leave);
        window.removeEventListener("resize", onResize);
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-ink px-4 py-3 font-mono text-xs uppercase tracking-widest text-paper transition-transform focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <header
        ref={headerRef}
        className="group/header fixed inset-x-0 top-0 z-50 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-500 data-[scrolled]:border-line data-[scrolled]:bg-paper/90 data-[scrolled]:backdrop-blur-md"
      >
        <div className="container-site flex h-[var(--header-h)] items-center justify-between gap-6 transition-[height] duration-500 group-data-[scrolled]/header:h-16">
          <Link href="/" aria-label="IBISTUDIO" className="relative z-10" onClick={() => setOpen(false)}>
            <Logo markClassName="size-8 sm:size-9" />
          </Link>

          <nav aria-label={t("mainNav")} className="hidden lg:block">
            <ul ref={navRef} className="relative flex items-center gap-1">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex min-h-11 items-center px-4 font-display text-[0.98rem] font-medium transition-colors",
                        active ? "text-ink" : "text-ink/65 hover:text-ink",
                      )}
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                );
              })}
              <span
                ref={indicatorRef}
                aria-hidden
                className="pointer-events-none invisible absolute bottom-1 left-0 h-[2px] bg-red"
                style={{ width: 0 }}
              />
            </ul>
          </nav>

          <div className="flex items-center gap-3 sm:gap-5">
            <LocaleSwitcher className="hidden sm:flex" />
            <Magnetic className="hidden md:inline-block">
              <ButtonLink href="/devis" className="min-h-11 px-5 text-[0.92rem]">
                {t("quote")}
              </ButtonLink>
            </Magnetic>
            <button
              type="button"
              className="relative z-10 inline-flex size-11 items-center justify-center lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("closeMenu") : t("openMenu")}
              onClick={() => setOpen((v) => !v)}
            >
              <span aria-hidden className="relative block h-3 w-6">
                <span className={cn("absolute left-0 top-0 h-[2px] w-6 bg-current transition-transform duration-500 ease-out-expo", open && "translate-y-[5px] rotate-45")} />
                <span className={cn("absolute bottom-0 left-0 h-[2px] w-6 bg-current transition-transform duration-500 ease-out-expo", open && "-translate-y-[5px] -rotate-45")} />
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} pathname={pathname} />
    </>
  );
}

function MobileMenu({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const t = useTranslations("nav");
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tl.current = gsap
        .timeline({ paused: true })
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: reduce ? 0 : 0.8, ease: "expo.inOut" })
        .from(el.querySelectorAll("[data-menu-item]"), { yPercent: 110, duration: reduce ? 0 : 0.8, stagger: 0.06 }, reduce ? 0 : 0.35);
    },
    { scope: ref },
  );

  useEffect(() => {
    const timeline = tl.current;
    if (!timeline) return;
    if (open) {
      timeline.timeScale(1).play();
      document.documentElement.style.overflow = "hidden";
      const first = ref.current?.querySelector<HTMLElement>("a");
      first?.focus({ preventScroll: true });
    } else {
      timeline.timeScale(1.6).reverse();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      id="mobile-menu"
      ref={ref}
      inert={!open}
      className="invisible fixed inset-0 z-40 flex flex-col bg-ink pt-[calc(var(--header-h)+2rem)] text-paper lg:hidden"
    >
      <nav aria-label={t("mainNav")} className="container-site flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {NAV.map((item, i) => (
            <li key={item.href} className="overflow-hidden">
              <Link
                href={item.href}
                data-menu-item
                onClick={onClose}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="flex items-baseline gap-4 py-2 font-display text-[clamp(2.4rem,10vw,4rem)] font-semibold leading-none tracking-[-0.04em] aria-[current=page]:text-red"
              >
                <span className="font-mono text-xs text-paper/40">{String(i + 1).padStart(2, "0")}</span>
                {t(item.key)}
              </Link>
            </li>
          ))}
          <li className="overflow-hidden">
            <Link href="/contact" data-menu-item onClick={onClose} className="flex items-baseline gap-4 py-2 font-display text-[clamp(2.4rem,10vw,4rem)] font-semibold leading-none tracking-[-0.04em]">
              <span className="font-mono text-xs text-paper/40">06</span>
              {t("contact")}
            </Link>
          </li>
        </ul>
      </nav>
      <div className="container-site flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 py-6">
        <LocaleSwitcher dark />
        <ButtonLink href="/devis" onClick={onClose}>
          {t("quote")}
        </ButtonLink>
      </div>
    </div>
  );
}
