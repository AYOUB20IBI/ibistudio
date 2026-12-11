import { cn } from "@/lib/utils";

/** Geometric "IB" glyph paths on a 100×100 grid (evenodd for the B counters). */
export const IB_PATH_I = "M20 26h12v48H20z";
export const IB_PATH_B =
  "M38 26h25c9 0 15 5.5 15 12.5 0 4.5-2.5 8-6.5 10 5 2 8.5 6 8.5 12 0 8-6.5 13.5-16 13.5H38zM50 35.5v9.5h12c3.3 0 5-1.9 5-4.75s-1.7-4.75-5-4.75zM50 54v10.5h13c3.8 0 6-2 6-5.25S66.8 54 63 54z";

type MarkProps = { className?: string; inverted?: boolean; title?: string };

/** The red square IB symbol. `inverted` draws a white square with red letters. */
export function LogoMark({ className, inverted = false, title }: MarkProps) {
  const bg = inverted ? "#FFFFFF" : "#F50008";
  const fg = inverted ? "#F50008" : "#FFFFFF";
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("block shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect width="100" height="100" fill={bg} data-logo-square />
      <g fill={fg} data-logo-letters>
        <path d={IB_PATH_I} />
        <path d={IB_PATH_B} fillRule="evenodd" />
      </g>
    </svg>
  );
}

type LogoProps = {
  className?: string;
  /** "light" = black wordmark for white backgrounds; "dark" = white wordmark. */
  variant?: "light" | "dark";
  showWordmark?: boolean;
  markClassName?: string;
};

export function Logo({ className, variant = "light", showWordmark = true, markClassName }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={cn("size-9", markClassName)} />
      {showWordmark && (
        <span
          className={cn(
            "font-display text-[1.45rem] font-bold leading-none tracking-[-0.04em]",
            variant === "dark" ? "text-paper" : "text-ink",
          )}
        >
          ibistudio<span className="text-red">.</span>
        </span>
      )}
      <span className="sr-only">IBISTUDIO</span>
    </span>
  );
}
