"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { gsap, useMotion } from "@/components/animation/gsap";
import { cn } from "@/lib/utils";

type Item = { id: string; slug: string; title: string; text: string; visual: ReactNode };

export function InteractiveList({ items, discover }: { items: Item[]; discover: string }) {
  const base = useId();
  const root = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);
  const first = useRef(true);

  // Wide layout only: the new preview is uncovered from the top.
  useMotion(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      const panel = root.current?.querySelector("[data-active] [data-preview]");
      if (panel) gsap.fromTo(panel, { clipPath: "inset(0% 0% 100% 0%)", y: 16 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.55, clearProps: "all" });
    },
    root,
    [active],
  );

  const isWide = () => window.matchMedia("(min-width: 1024px)").matches;

  return (
    <ul ref={root} className="relative border-t border-paper/20 lg:min-h-[44rem] lg:border-t-0">
      {items.map((item, i) => {
        const on = active === item.id;
        return (
          <li key={item.id} data-active={on || undefined} className="group/row">
            <h3 className="lg:w-[46%]">
              <button
                type="button"
                id={`${base}-b${i}`}
                aria-expanded={on}
                aria-controls={`${base}-p${i}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && isWide() && setActive(item.id)}
                onFocus={(e) => isWide() && e.currentTarget.matches(":focus-visible") && setActive(item.id)}
                onClick={() => setActive((cur) => (cur === item.id && !isWide() ? null : item.id))}
                className={cn(
                  "flex w-full items-center gap-3 border-b py-4 text-left font-display text-[clamp(1.35rem,1rem+1.15vw,2.1rem)] font-semibold leading-tight tracking-[-0.03em] transition-colors duration-300 lg:py-[1.05rem]",
                  on ? "border-red text-red" : "border-paper/20 text-paper hover:text-red",
                )}
              >
                <span className={cn("transition-colors", on ? "text-red" : "text-paper/55")}>{String(i + 1).padStart(2, "0")} /</span>
                <span className="flex-1">{item.title}</span>
                <ArrowRight aria-hidden className={cn("size-6 shrink-0 transition-transform duration-300 max-lg:rotate-90", on && "max-lg:-rotate-90 lg:translate-x-1")} />
              </button>
            </h3>
            <div
              id={`${base}-p${i}`}
              role="region"
              aria-labelledby={`${base}-b${i}`}
              inert={!on}
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-out-expo lg:absolute lg:right-0 lg:top-0 lg:block lg:w-[48%] lg:transition-none",
                on ? "grid-rows-[1fr]" : "grid-rows-[0fr] lg:hidden",
              )}
            >
              <div className={cn("panel-content overflow-hidden lg:overflow-visible", !on && "is-closed")}>
                <div data-preview className="py-6 lg:py-0">
                  {item.visual}
                  <p className="mt-6 max-w-xl text-paper/75">{item.text}</p>
                  <Link href={{ pathname: "/services/[slug]", params: { slug: item.slug } }} className="group/link mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-red">
                    <span className="link-underline">{discover}<span className="sr-only"> : {item.title}</span></span>
                    <ArrowRight aria-hidden className="size-4 transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
