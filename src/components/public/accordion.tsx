"use client";

import { useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { gsap, useGSAP } from "@/components/animation/gsap";
import { cn } from "@/lib/utils";

type Item = { id: string; question: string; answer: string };

/** Accessible accordion (button + region), height animated with GSAP. */
export function Accordion({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div className="border-t border-ink">
      {items.map((item, i) => (
        <AccordionItem
          key={item.id}
          item={item}
          index={i}
          open={open === item.id}
          onToggle={() => setOpen((cur) => (cur === item.id ? null : item.id))}
        />
      ))}
    </div>
  );
}

function AccordionItem({ item, index, open, onToggle }: { item: Item; index: number; open: boolean; onToggle: () => void }) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      const el = panel.current;
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (first.current || reduce) {
        first.current = false;
        gsap.set(el, { height: open ? "auto" : 0 });
        return;
      }
      gsap.to(el, { height: open ? "auto" : 0, duration: 0.6, ease: "expo.out" });
    },
    { dependencies: [open] },
  );

  return (
    <div className="border-b border-ink/15">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="group flex w-full items-start gap-5 py-7 text-left md:gap-8"
        >
          <span className="pt-1 font-mono text-sm text-red">{String(index + 1).padStart(2, "0")}</span>
          <span className="flex-1 font-display text-[clamp(1.15rem,1rem+0.6vw,1.6rem)] font-semibold leading-snug tracking-[-0.02em] transition-colors group-hover:text-red">
            {item.question}
          </span>
          <span
            aria-hidden
            className={cn(
              "inline-flex size-10 shrink-0 items-center justify-center border transition-all duration-500",
              open ? "rotate-45 border-red bg-red text-paper" : "border-ink/20",
            )}
          >
            <Plus className="size-5" />
          </span>
        </button>
      </h3>
      <div
        ref={panel}
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        inert={!open}
        className="overflow-hidden"
      >
        <p className="max-w-3xl pb-8 pl-[calc(1.25rem+2ch)] text-muted md:pl-[calc(2rem+2ch)]">
          {item.answer}
        </p>
      </div>
    </div>
  );
}
