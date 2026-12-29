import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section label: red four-point star + mono caps. */
export function Label({ children, className, dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <p className={cn("eyebrow flex items-center gap-2.5", dark ? "!text-red" : "!text-red-text", className)}>
      <svg viewBox="0 0 16 16" aria-hidden className="size-[0.95em] shrink-0 fill-current">
        <path d="M8 0l1.7 6.3L16 8l-6.3 1.7L8 16l-1.7-6.3L0 8l6.3-1.7z" />
      </svg>
      {children}
    </p>
  );
}

/** Registration cross used at grid intersections. */
export function Cross({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2", className)}>
      <span className="absolute left-1/2 top-0 h-full w-px bg-current" />
      <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
    </span>
  );
}

const WORD = "IBISTUDIO".split("");

/** Giant wordmark with diagonal cuts. Decorative: the accessible name lives in the logo. */
export function Wordmark({ className, letterAttr = false }: { className?: string; letterAttr?: boolean }) {
  return (
    <span aria-hidden className={cn("sliced block select-none whitespace-nowrap font-display font-bold uppercase leading-[0.8] tracking-[-0.055em]", className)}>
      {letterAttr
        ? WORD.map((c, i) => (
            <span key={i} className="inline-block overflow-hidden py-[0.06em] pr-[0.055em] -mr-[0.055em] align-top">
              <span data-letter className="inline-block">{c}</span>
            </span>
          ))
        : "IBISTUDIO"}
    </span>
  );
}

/** Thin drafting arrow. */
export function DraftArrow({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 10" className={cn("h-2.5 w-24 stroke-current", className)} fill="none">
      <path d="M0 5h98M92 1l6 4-6 4" strokeWidth="1" />
    </svg>
  );
}

type Band = { x: [number, number, number, number]; fill: string };

/**
 * Layered diagonal bands. Coordinates are % of the box: top-left, top-right,
 * bottom-right, bottom-left x. `flip` leans them the other way.
 */
const BANDS: Band[] = [
  { x: [41, 45, 27, 23], fill: "left" },
  { x: [45, 60, 42, 27], fill: "#F50008" },
  { x: [60, 63, 45, 42], fill: "#C40006" },
  { x: [63, 67.5, 49.5, 45], fill: "#F50008" },
  { x: [69, 70.5, 52.5, 51], fill: "#F50008" },
  { x: [70.5, 73, 55, 52.5], fill: "right" },
];

export function RedBands({ className, flip = false }: { className?: string; flip?: boolean }) {
  // Unique ids: gradients defined in a hidden copy (the intro) would not paint.
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-0 size-full", flip && "-scale-x-100", className)}>
      <defs>
        <linearGradient id={`${id}-left`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F50008" stopOpacity="0.55" />
          <stop offset="0.75" stopColor="#F50008" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-right`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.25" stopColor="#F50008" stopOpacity="0" />
          <stop offset="1" stopColor="#F50008" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {BANDS.map((b, i) => (
        <polygon key={i} data-band points={`${b.x[0]},0 ${b.x[1]},0 ${b.x[2]},100 ${b.x[3]},100`} fill={b.fill.startsWith("#") ? b.fill : `url(#${id}-${b.fill})`} />
      ))}
      {/* Short offset slab that breaks the straight edge, as in the brand artwork */}
      <polygon data-band points="43,0 56,0 51.5,25 38.5,25" fill="#F50008" />
      <polygon points="56,0 56.3,0 51.8,25 51.5,25" fill="#A80005" opacity="0.6" />
    </svg>
  );
}
