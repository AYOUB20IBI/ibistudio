import { cn } from "@/lib/utils";

/** Plain (server-safe) class helper for admin buttons and button-like links. */
export type Tone = "primary" | "dark" | "outline" | "danger" | "ghost";

const tones: Record<Tone, string> = {
  primary: "bg-red text-paper hover:bg-red-dark",
  dark: "bg-ink text-paper hover:bg-graphite",
  outline: "border border-line bg-paper text-ink hover:border-ink",
  danger: "border border-red/30 bg-paper text-red hover:bg-red hover:text-paper",
  ghost: "text-ink hover:bg-mist",
};

export function abtn(tone: Tone = "dark", className?: string) {
  return cn(
    "inline-flex min-h-10 items-center justify-center gap-2 px-4 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
    tones[tone],
    className,
  );
}
