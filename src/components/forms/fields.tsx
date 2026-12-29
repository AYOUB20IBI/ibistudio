"use client";

import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function useFieldError() {
  const t = useTranslations("validation");
  return (message?: string) => {
    if (!message) return undefined;
    return t.has(message as "required") ? t(message as "required") : t("invalid");
  };
}

type FieldShellProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
};

export function Field({ id, label, error, hint, required, children, className }: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[0.98rem] font-medium">
        {label}
        {required && <span className="ml-1 text-red" aria-hidden>*</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-red-text">
          {error}
        </p>
      )}
    </div>
  );
}

const inputBase =
  "w-full rounded-lg border border-ink/45 bg-paper px-4 py-3 text-[1.0625rem] text-ink placeholder:text-muted transition-colors focus:border-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red/35 aria-[invalid=true]:border-red";

export const Input = forwardRef<HTMLInputElement, ComponentProps<"input"> & { invalid?: boolean; describedBy?: string }>(
  function Input({ className, invalid, describedBy, ...props }, ref) {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(inputBase, className)}
        {...props}
      />
    );
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea"> & { invalid?: boolean; describedBy?: string }>(
  function Textarea({ className, invalid, describedBy, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(inputBase, "min-h-36 resize-y", className)}
        {...props}
      />
    );
  },
);

/** Visually hidden honeypot field (bots fill it, humans never see it). */
export function Honeypot(props: ComponentProps<"input">) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
}

export function ChoiceCard({
  checked,
  children,
  className,
  ...props
}: ComponentProps<"input"> & { children: ReactNode }) {
  return (
    <label
      className={cn(
        "relative flex min-h-14 cursor-pointer items-center gap-4 rounded-lg border px-5 py-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red",
        checked ? "border-ink bg-ink text-paper" : "border-ink/25 hover:border-ink",
        className,
      )}
    >
      <input className="sr-only" checked={checked} {...props} />
      {children}
    </label>
  );
}
