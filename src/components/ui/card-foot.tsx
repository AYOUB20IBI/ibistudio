import { ArrowRight } from "lucide-react";

/**
 * Foot of a card: number on slanted brand bands, arrow on the right.
 * The bands run across the card when the enclosing `group` is hovered or its link focused.
 */
export function CardFoot({ index, label }: { index: number; /** Shown next to the arrow when the card is wide enough. */ label?: string }) {
  return (
    <div aria-hidden className="@container relative h-14 shrink-0 overflow-hidden">
      <span className="absolute inset-y-0 left-0 w-full -translate-x-[calc(100%-11rem)] -skew-x-[24deg] transition-transform duration-700 ease-out-expo group-has-[a:focus-visible]:translate-x-[16%] group-hover:translate-x-[16%]">
        <span className="absolute inset-y-0 -left-full right-[3.4rem] bg-red-fill" />
        <span className="absolute inset-y-0 right-[2.3rem] w-[1.1rem] bg-red-dark" />
        <span className="absolute inset-y-0 right-[1.1rem] w-[0.6rem] bg-red-fill" />
        <span className="absolute inset-y-0 right-[0.35rem] w-[0.2rem] bg-red-fill" />
      </span>
      <span className="absolute left-6 top-1/2 -translate-y-1/2 font-mono text-sm font-medium text-paper xl:left-7">{String(index + 1).padStart(2, "0")}</span>
      <span className="absolute right-6 top-1/2 flex -translate-y-1/2 items-center gap-2 text-[0.95rem] font-semibold transition-[color,translate] duration-500 group-has-[a:focus-visible]:text-paper group-hover:translate-x-1 group-hover:text-paper">
        {label && <span className="hidden @[24rem]:inline">{label}</span>}
        <ArrowRight className="size-5" />
      </span>
    </div>
  );
}
