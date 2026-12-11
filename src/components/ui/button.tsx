import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Variant = "primary" | "dark" | "outline" | "outline-light" | "light" | "ghost";

const base =
  "group/btn relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden px-6 py-3 font-display text-[0.98rem] font-semibold tracking-[-0.01em] transition-colors duration-300 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-red text-paper hover:bg-ink",
  dark: "bg-ink text-paper hover:bg-red",
  light: "bg-paper text-ink hover:bg-red hover:text-paper",
  outline: "border border-ink/80 text-ink hover:bg-ink hover:text-paper",
  "outline-light": "border border-paper/50 text-paper hover:bg-paper hover:text-ink",
  ghost: "px-0 text-ink hover:text-red",
};

export function buttonClasses(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

function Arrow() {
  return (
    <span aria-hidden className="relative inline-flex size-5 overflow-hidden">
      <ArrowUpRight className="absolute size-5 transition-transform duration-500 ease-out-expo group-hover/btn:-translate-y-5 group-hover/btn:translate-x-5" />
      <ArrowUpRight className="absolute size-5 -translate-x-5 translate-y-5 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" />
    </span>
  );
}

type LinkProps = ComponentProps<typeof Link> & { variant?: Variant; arrow?: boolean; children: ReactNode };

export function ButtonLink({ variant = "primary", arrow = true, className, children, ...props }: LinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </Link>
  );
}

type AnchorProps = ComponentProps<"a"> & { variant?: Variant; arrow?: boolean };

export function ButtonAnchor({ variant = "primary", arrow = true, className, children, ...props }: AnchorProps) {
  return (
    <a className={buttonClasses(variant, className)} {...props}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </a>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; arrow?: boolean };

export function Button({ variant = "primary", arrow = false, className, children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...props}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </button>
  );
}

export { Arrow as ButtonArrow };
