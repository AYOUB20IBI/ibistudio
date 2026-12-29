"use client";

import { useId, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/animation/gsap";
import { cn } from "@/lib/utils";

type Item = { id: string; question: string; answer: string };

/** Accessible accordion (button + region), height animated with GSAP. */
export function Accordion({ items, headingLevel = 3 }: { items: Item[]; headingLevel?: 3 | 4 }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div>
      {items.map((item) => (
        <AccordionItem key={item.id} item={item} heading={`h${headingLevel}`} open={open === item.id} onToggle={() => setOpen((cur) => (cur === item.id ? null : item.id))} />
      ))}
    </div>
  );
}

function AccordionItem({ item, heading: H, open, onToggle }: { item: Item; heading: "h3" | "h4"; open: boolean; onToggle: () => void }) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(open);
  const [initiallyOpen] = useState(open);

  useGSAP(
    () => {
      const el = panel.current;
      if (!el || previous.current === open) return;
      previous.current = open;
      const height = open ? "auto" : 0;
      if (prefersReducedMotion()) gsap.set(el, { height });
      else gsap.to(el, { height, duration: 0.5, ease: "expo.out" });
    },
    { dependencies: [open] },
  );

  return (
    <div className="relative border-b border-line">
      <span aria-hidden className={cn("absolute bottom-6 left-0 top-6 w-[3px] origin-top bg-red transition-transform duration-500 ease-out-expo", open ? "scale-y-100" : "scale-y-0")} />
      <H>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className={cn("group flex w-full items-center gap-5 py-6 text-left transition-[padding] duration-500 ease-out-expo", open && "pl-6")}
        >
          <span className="flex-1 font-display text-[clamp(1.1rem,1rem+0.4vw,1.4rem)] font-semibold leading-snug tracking-[-0.02em] transition-colors group-hover:text-red-text">{item.question}</span>
          <span aria-hidden className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300", open ? "bg-red-fill text-paper" : "text-ink group-hover:bg-mist")}>
            {open ? <Minus className="size-4" /> : <Plus className="size-5" />}
          </span>
        </button>
      </H>
      {/* Server HTML already has the right height, so nothing jumps on load. */}
      <div ref={panel} id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} inert={!open} className="overflow-hidden" style={{ height: initiallyOpen ? "auto" : 0 }}>
        <p className="max-w-3xl pb-7 pl-6 pr-10 text-graphite/85">{item.answer}</p>
      </div>
    </div>
  );
}
