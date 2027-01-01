"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";
import { Logo } from "@/components/brand/logo";
import { ServiceIcon } from "@/components/public/service-icon";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/animation/effects";
import { gsap, INTRO_REVEAL_EVENT, introIsCovering, prefersReducedMotion, useGSAP } from "@/components/animation/gsap";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";

type StaticPathname = Exclude<AppPathname, `${string}[slug]`>;
export type HeaderService = { id: string; slug: string; title: string; icon: string; shortDescription: string };

const NAV: { href: StaticPathname; key: "home" | "services" | "projects" | "pricing" | "studio" | "blog" }[] = [
  { href: "/", key: "home" },
  { href: "/services", key: "services" },
  { href: "/projets", key: "projects" },
  { href: "/tarifs", key: "pricing" },
  { href: "/studio", key: "studio" },
  { href: "/blog", key: "blog" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ services, pricing }: { services: HeaderService[]; pricing: boolean }) {
  const links = pricing ? NAV : NAV.filter((item) => item.key !== "pricing");
  const t = useTranslations("nav");
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const focusPanel = useRef(false);
  const clickedAt = useRef([-9, -9]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  // Header state on scroll: written to a data attribute, no re-render per frame.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const onScroll = () => el.toggleAttribute("data-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // First visit: the bar settles in as the curtain opens.
  useGSAP(() => {
    if (!introIsCovering() || !headerRef.current) return;
    const items = headerRef.current.querySelectorAll("[data-nav-item]");
    const tween = gsap.from(items, { y: -18, opacity: 0, duration: 0.7, stagger: 0.045, paused: true, clearProps: "all" });
    const play = () => tween.play();
    window.addEventListener(INTRO_REVEAL_EVENT, play, { once: true });
    const fallback = window.setTimeout(play, 6000);
    return () => {
      window.removeEventListener(INTRO_REVEAL_EVENT, play);
      window.clearTimeout(fallback);
    };
  });

  // Red dot that slides to the hovered or active item.
  useGSAP(
    () => {
      const nav = navRef.current;
      const dot = dotRef.current;
      if (!nav || !dot) return;
      const place = (target: HTMLElement | null, animate: boolean) => {
        if (!target) {
          gsap.to(dot, { autoAlpha: 0, duration: 0.2 });
          return;
        }
        const x = target.offsetLeft + 4;
        if (animate && !prefersReducedMotion() && gsap.getProperty(dot, "opacity")) gsap.to(dot, { x, autoAlpha: 1, duration: 0.5 });
        else gsap.set(dot, { x, autoAlpha: 1 });
      };
      const active = () => nav.querySelector<HTMLElement>('li:has(> [aria-current="page"])');
      place(active(), true);
      const items = Array.from(nav.querySelectorAll<HTMLElement>("li"));
      const enter = (e: Event) => place(e.currentTarget as HTMLElement, true);
      const leave = () => place(active(), true);
      const resize = () => place(active(), false);
      items.forEach((l) => {
        l.addEventListener("pointerenter", enter);
        l.addEventListener("focusin", enter);
      });
      nav.addEventListener("pointerleave", leave);
      nav.addEventListener("focusout", leave);
      window.addEventListener("resize", resize);
      document.fonts?.ready.then(resize).catch(() => undefined);
      return () => {
        items.forEach((l) => {
          l.removeEventListener("pointerenter", enter);
          l.removeEventListener("focusin", enter);
        });
        nav.removeEventListener("pointerleave", leave);
        nav.removeEventListener("focusout", leave);
        window.removeEventListener("resize", resize);
      };
    },
    { dependencies: [pathname] },
  );

  // After a page transition the browser reports the pointer, still where it clicked, as a new hover.
  const restingOnClick = (e: { clientX: number; clientY: number }) =>
    Math.hypot(e.clientX - clickedAt.current[0], e.clientY - clickedAt.current[1]) <= 2;

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    focusPanel.current = false;
    if (services.length) setMegaOpen(true);
  };
  const closeMegaSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  };
  const closeAll = () => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(false);
    setMenuOpen(false);
  };

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-[10px] bg-ink px-4 py-3 text-sm font-semibold text-paper transition-transform focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <header
        ref={headerRef}
        className="group/header fixed inset-x-0 top-0 z-50 border-b border-line bg-paper"
        onKeyDown={(e) => {
          if (e.key !== "Escape" || !megaOpen) return;
          setMegaOpen(false);
          headerRef.current?.querySelector<HTMLElement>("[data-mega-toggle]")?.focus();
        }}
        onBlur={(e) => {
          if (megaOpen && e.relatedTarget && !headerRef.current?.contains(e.relatedTarget as Node)) setMegaOpen(false);
        }}
      >
        <div className="container-site flex h-[var(--header-h)] items-center justify-between gap-6 transition-[height] duration-500 ease-out-expo group-data-[scrolled]/header:h-16">
          <Link href="/" className="relative z-10 shrink-0" onClick={closeAll} data-nav-item>
            <Logo markClassName="size-9" />
          </Link>

          <nav aria-label={t("mainNav")} className="relative hidden lg:block">
            <ul ref={navRef} className="flex items-center gap-1 xl:gap-3">
              {links.map((item) => {
                const active = isActive(pathname, item.href);
                const mega = item.key === "services" && services.length > 0;
                return (
                  <li
                    key={item.href}
                    data-nav-item
                    className="flex items-center"
                    onPointerEnter={mega ? (e) => e.pointerType === "mouse" && !restingOnClick(e) && openMega() : undefined}
                    onPointerLeave={
                      mega
                        ? (e) => {
                            if (e.pointerType !== "mouse") return;
                            if (!restingOnClick(e)) clickedAt.current = [-9, -9];
                            closeMegaSoon();
                          }
                        : undefined
                    }
                  >
                    <Link
                      href={item.href}
                      onClick={(e) => {
                        clickedAt.current = [e.clientX, e.clientY];
                        closeAll();
                      }}
                      aria-current={active ? "page" : undefined}
                      className={cn("inline-flex min-h-11 items-center pl-5 pr-2 text-base transition-colors", active ? "font-semibold text-ink" : "text-ink/80 hover:text-ink")}
                    >
                      {t(item.key)}
                    </Link>
                    {mega && (
                      <button
                        type="button"
                        data-mega-toggle
                        aria-expanded={megaOpen}
                        aria-controls="services-menu"
                        aria-label={t("servicesMenu")}
                        onClick={(e) => {
                          // Keyboard activation (no pointer): move into the panel once it is open.
                          focusPanel.current = e.detail === 0 && !megaOpen;
                          setMegaOpen((v) => !v);
                        }}
                        className="-ml-1.5 inline-flex h-11 w-7 items-center justify-center text-ink/70 hover:text-ink"
                      >
                        <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-300", megaOpen && "rotate-180")} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <span ref={dotRef} aria-hidden className="pointer-events-none invisible absolute left-0 top-1/2 -mt-1 block size-2 rounded-full bg-red" />
          </nav>

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <div data-nav-item className="hidden sm:block">
              <LocaleSwitcher />
            </div>
            <div data-nav-item className="hidden md:block">
              <Magnetic>
                <ButtonLink href="/devis" onClick={closeAll} arrow={false} className="min-h-11 px-5 py-2">
                  {t("quote")}
                </ButtonLink>
              </Magnetic>
            </div>
            <button
              type="button"
              data-nav-item
              data-menu-toggle
              className="relative z-10 -mr-2 inline-flex size-11 items-center justify-center lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span aria-hidden className="relative block h-3 w-6">
                <span className={cn("absolute left-0 top-0 h-[2px] w-6 bg-current transition-transform duration-500 ease-out-expo", menuOpen && "translate-y-[5px] rotate-45")} />
                <span className={cn("absolute bottom-0 left-0 h-[2px] w-6 bg-current transition-transform duration-500 ease-out-expo", menuOpen && "-translate-y-[5px] -rotate-45")} />
              </span>
            </button>
          </div>
        </div>
        {services.length > 0 && (
          <MegaMenu services={services} open={megaOpen} focusOnOpen={focusPanel} onEnter={openMega} onLeave={closeMegaSoon} onNavigate={closeAll} />
        )}
      </header>
      <MobileMenu links={links} services={services} open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} />
    </>
  );
}

function MegaMenu({
  services,
  open,
  focusOnOpen,
  onEnter,
  onLeave,
  onNavigate,
}: {
  services: HeaderService[];
  open: boolean;
  focusOnOpen: RefObject<boolean>;
  onEnter: () => void;
  onLeave: () => void;
  onNavigate: () => void;
}) {
  const t = useTranslations("nav");
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const d = prefersReducedMotion() ? 0 : 1;
      tl.current = gsap
        .timeline({ paused: true })
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45 * d, ease: "power3.out" })
        .from(el.querySelectorAll("[data-mega-item]"), { y: 14 * d, opacity: d ? 0 : 1, duration: 0.4 * d, stagger: 0.025 * d, ease: "power2.out" }, 0.08 * d);
    },
    { scope: ref },
  );

  useEffect(() => {
    if (!open) {
      tl.current?.timeScale(2).reverse();
      return;
    }
    tl.current?.timeScale(1).play();
    if (!focusOnOpen.current) return;
    const timer = window.setTimeout(() => ref.current?.querySelector("a")?.focus({ preventScroll: true }), 80);
    return () => window.clearTimeout(timer);
  }, [open, focusOnOpen]);

  return (
    <div
      id="services-menu"
      ref={ref}
      inert={!open}
      onPointerEnter={onEnter}
      onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()}
      className="invisible absolute inset-x-0 top-full hidden max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-t border-line bg-paper lg:block"
    >
      <div className="container-site grid grid-cols-12 gap-8 py-8">
        <ul className="col-span-9 grid grid-cols-3 border-l border-t border-line">
          {services.map((s) => (
            <li key={s.id} data-mega-item className="border-b border-r border-line">
              <Link
                href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}
                onClick={onNavigate}
                className="group/item flex h-full gap-4 p-5 transition-colors hover:bg-mist focus-visible:bg-mist focus-visible:-outline-offset-2"
              >
                <ServiceIcon name={s.icon} className="mt-0.5 size-5 shrink-0 text-red" />
                <span>
                  <span className="block font-display text-[1.05rem] font-semibold leading-tight tracking-[-0.015em] transition-colors group-hover/item:text-red-text">{s.title}</span>
                  <span className="mt-1.5 line-clamp-2 block text-sm leading-snug text-muted">{s.shortDescription}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div data-mega-item className="col-span-3 flex flex-col justify-between rounded-xl bg-ink p-6 text-paper">
          <div>
            <p className="font-display text-xl font-semibold tracking-[-0.02em]">{t("menuTitle")}</p>
            <p className="mt-3 text-sm leading-relaxed text-paper/70">{t("menuText")}</p>
          </div>
          <div className="mt-6 flex flex-col items-start gap-3">
            <ButtonLink href="/devis" onClick={onNavigate} className="min-h-11 w-full py-2">{t("quote")}</ButtonLink>
            <Link href="/services" onClick={onNavigate} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-red">
              {t("allServices")} <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileMenu({ links, services, open, onClose, pathname }: { links: typeof NAV; services: HeaderService[]; open: boolean; onClose: () => void; pathname: string }) {
  const t = useTranslations("nav");
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [sub, setSub] = useState(false);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const d = prefersReducedMotion() ? 0 : 1;
      tl.current = gsap
        .timeline({ paused: true })
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 * d, ease: "expo.inOut" })
        .from(el.querySelectorAll("[data-menu-item]"), { y: 28 * d, opacity: d ? 0 : 1, duration: 0.5 * d, stagger: 0.04 * d }, 0.22 * d);
    },
    { scope: ref },
  );

  useEffect(() => {
    const timeline = tl.current;
    if (!timeline) return;
    const rest = [document.getElementById("main"), document.querySelector("footer")];
    const toggle = document.querySelector<HTMLElement>("[data-menu-toggle]");
    if (!open) {
      timeline.timeScale(1.8).reverse();
      return;
    }
    timeline.timeScale(1).play();
    document.documentElement.style.overflow = "hidden";
    // After the first frame: making the whole page inert is costly and would delay the menu.
    let cover: number | undefined;
    const frame = requestAnimationFrame(() => {
      cover = window.setTimeout(() => rest.forEach((el) => el && (el.inert = true)));
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onClose();
      toggle?.focus();
    };
    // The menu belongs to small screens: leave it when the layout switches to desktop.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && onClose();
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(cover);
      document.documentElement.style.overflow = "";
      rest.forEach((el) => el && (el.inert = false));
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open, onClose]);

  const big = "flex min-h-14 flex-1 items-center font-display text-[clamp(1.9rem,8.5vw,3rem)] font-semibold leading-none tracking-[-0.04em] aria-[current=page]:text-red";
  return (
    <div
      id="mobile-menu"
      ref={ref}
      inert={!open}
      className="invisible fixed inset-0 z-40 flex flex-col bg-ink pt-[var(--header-h)] text-paper lg:hidden"
    >
      <nav aria-label={t("mainNav")} className="container-site flex-1 overflow-y-auto overscroll-contain py-6">
        <ul className="divide-y divide-paper/15 border-b border-paper/15">
          {[...links, { href: "/contact" as const, key: "contact" as const }].map((item) => (
            <li key={item.href} data-menu-item>
              <div className="flex items-center">
                <Link href={item.href} onClick={onClose} aria-current={isActive(pathname, item.href) ? "page" : undefined} className={big}>
                  {t(item.key)}
                </Link>
                {item.key === "services" && services.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={sub}
                    aria-controls="mobile-services"
                    aria-label={t("servicesMenu")}
                    onClick={() => setSub((v) => !v)}
                    className="inline-flex size-12 items-center justify-center rounded-[10px] border border-paper/25"
                  >
                    <ChevronDown aria-hidden className={cn("size-5 transition-transform duration-300", sub && "rotate-180")} />
                  </button>
                )}
              </div>
              {item.key === "services" && services.length > 0 && (
                <div id="mobile-services" inert={!sub} className={cn("grid transition-[grid-template-rows] duration-300 ease-out", sub ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <ul className="overflow-hidden">
                    {services.map((s) => (
                      <li key={s.id}>
                        <Link
                          href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}
                          onClick={onClose}
                          className="flex min-h-12 items-center gap-3 py-2 text-[1.05rem] text-paper/85"
                        >
                          <ServiceIcon name={s.icon} className="size-5 shrink-0 text-red" />
                          {s.title}
                        </Link>
                      </li>
                    ))}
                    <li className="h-3" aria-hidden />
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="container-site flex items-center justify-between gap-4 border-t border-paper/15 py-4">
        <LocaleSwitcher dark />
        <ButtonLink href="/devis" onClick={onClose}>
          {t("quote")}
        </ButtonLink>
      </div>
    </div>
  );
}
