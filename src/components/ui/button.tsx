import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Variant = "primary" | "dark" | "outline" | "outline-light" | "light" | "ghost";

const base =
  "group/btn relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-[10px] px-5 py-3 font-sans text-base font-semibold leading-tight tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.98] focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-red-fill text-paper hover:bg-red-dark",
  dark: "bg-ink text-paper hover:bg-red-fill",
  light: "bg-paper text-ink hover:bg-red-fill hover:text-paper",
  outline: "border border-ink/80 text-ink hover:bg-ink hover:text-paper",
  "outline-light": "border border-paper/50 text-paper hover:bg-paper hover:text-ink",
  ghost: "px-0 text-ink hover:text-red-text",
};

export function buttonClasses(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

function Arrow({ variant = "primary" }: { variant?: Variant }) {
  const out = variant.startsWith("outline");
  const Icon = out ? ArrowUpRight : ArrowRight;
  const leave = out ? "group-hover/btn:-translate-y-5 group-hover/btn:translate-x-5" : "group-hover/btn:translate-x-5";
  const enter = out ? "-translate-x-5 translate-y-5" : "-translate-x-5";
  return (
    <span aria-hidden className="relative inline-flex size-[1.15em] shrink-0 overflow-hidden">
      <Icon className={cn("absolute size-full transition-transform duration-500 ease-out-expo", leave)} />
      <Icon className={cn("absolute size-full transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0 group-hover/btn:translate-y-0", enter)} />
    </span>
  );
}

type LinkProps = ComponentProps<typeof Link> & { variant?: Variant; arrow?: boolean; children: ReactNode };

export function ButtonLink({ variant = "primary", arrow = true, className, children, ...props }: LinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props}>
      <span>{children}</span>
      {arrow && <Arrow variant={variant} />}
    </Link>
  );
}

type AnchorProps = ComponentProps<"a"> & { variant?: Variant; arrow?: boolean };

export function ButtonAnchor({ variant = "primary", arrow = true, className, children, ...props }: AnchorProps) {
  return (
    <a className={buttonClasses(variant, className)} {...props}>
      <span>{children}</span>
      {arrow && <Arrow variant={variant} />}
    </a>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; arrow?: boolean };

export function Button({ variant = "primary", arrow = false, className, children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...props}>
      <span>{children}</span>
      {arrow && <Arrow variant={variant} />}
    </button>
  );
}
