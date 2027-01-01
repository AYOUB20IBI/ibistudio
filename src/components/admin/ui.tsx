"use client";

import { forwardRef, useRef, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { abtn, type Tone } from "./button-styles";

/* ───────────── Buttons ───────────── */

export { abtn };

export function AButton({ tone = "dark", className, loading, children, type = "button", ...props }: ComponentProps<"button"> & { tone?: Tone; loading?: boolean }) {
  return (
    <button type={type} className={abtn(tone, className)} {...props} disabled={loading || props.disabled} aria-busy={loading}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ALink({ tone = "dark", className, ...props }: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={abtn(tone, className)} {...props} />;
}

/* ───────────── Inputs ───────────── */

const field =
  "w-full border border-line bg-paper px-3 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none aria-[invalid=true]:border-red";

export const AInput = forwardRef<HTMLInputElement, ComponentProps<"input">>(function AInput({ className, ...p }, ref) {
  return <input ref={ref} className={cn(field, className)} {...p} />;
});

export const ATextarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(function ATextarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={cn(field, "min-h-28 resize-y", className)} {...p} />;
});

export const ASelect = forwardRef<HTMLSelectElement, ComponentProps<"select">>(function ASelect({ className, ...p }, ref) {
  return <select ref={ref} className={cn(field, "pr-8", className)} {...p} />;
});

export function AField({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-graphite">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-red">
          {error}
        </p>
      )}
    </div>
  );
}

export function ACheckbox({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" className="size-4 accent-[#F50008]" {...props} />
      {label}
    </label>
  );
}

/* ───────────── Layout helpers ───────────── */

export function Panel({ title, description, children, className, actions }: { title?: string; description?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn("border border-line bg-paper", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            {title && <h2 className="font-display text-base font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function LocaleTabs({ children, errors }: { children: (locale: "fr" | "en") => ReactNode; errors?: { fr?: boolean; en?: boolean } }) {
  const [active, setActive] = useState<"fr" | "en">("fr");
  return (
    <div>
      <div role="tablist" aria-label="Langue du contenu" className="mb-5 flex border-b border-line">
        {(["fr", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={active === l}
            onClick={() => setActive(l)}
            className={cn(
              "-mb-px inline-flex min-h-10 items-center gap-2 border-b-2 px-4 font-mono text-xs uppercase tracking-widest",
              active === l ? "border-red text-ink" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {l === "fr" ? "Français" : "English"}
            {errors?.[l] && <span className="size-1.5 rounded-full bg-red" aria-label="Erreurs" />}
          </button>
        ))}
      </div>
      {(["fr", "en"] as const).map((l) => (
        <div key={l} role="tabpanel" hidden={active !== l}>
          {children(l)}
        </div>
      ))}
    </div>
  );
}

export function StatusBadge({ value }: { value: string }) {
  const map: Record<string, [string, string]> = {
    published: ["Publié", "bg-[#e7f6ec] text-[#166534]"],
    draft: ["Brouillon", "bg-mist text-graphite"],
    new: ["Nouveau", "bg-red text-paper"],
    in_review: ["En étude", "bg-[#fff4d6] text-[#854d0e]"],
    contacted: ["Contacté", "bg-[#e0ecff] text-[#1e40af]"],
    accepted: ["Accepté", "bg-[#e7f6ec] text-[#166534]"],
    rejected: ["Refusé", "bg-[#fde8e8] text-[#9b1c1c]"],
    archived: ["Archivé", "bg-mist text-muted"],
    unread: ["Non lu", "bg-red text-paper"],
    read: ["Lu", "bg-mist text-graphite"],
  };
  const [label, cls] = map[value] ?? [value, "bg-mist text-graphite"];
  return <span className={cn("inline-flex items-center px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider", cls)}>{label}</span>;
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-line px-6 py-16 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {text && <p className="max-w-md text-sm text-muted">{text}</p>}
      {action}
    </div>
  );
}

/* ───────────── Confirm + delete ───────────── */

type Result = { ok: true; message?: string } | { ok: false; error: string };

/** Destructive action behind a native confirmation dialog. */
export function ConfirmAction({
  action,
  label = "Supprimer",
  title = "Confirmer la suppression",
  description = "Cette action est définitive.",
  redirectTo,
  tone = "danger",
  icon = true,
  className,
}: {
  action: () => Promise<Result>;
  label?: string;
  title?: string;
  description?: string;
  redirectTo?: string;
  tone?: Tone;
  icon?: boolean;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = () =>
    start(async () => {
      const res = await action();
      dialog.current?.close();
      if (res.ok) {
        toast.success(res.message ?? "Opération effectuée.");
        if (redirectTo) router.push(redirectTo);
        else router.refresh();
      } else toast.error(res.error);
    });
  return (
    <>
      <AButton tone={tone} className={className} onClick={() => dialog.current?.showModal()} aria-label={label}>
        {icon && <Trash2 className="size-4" aria-hidden />}
        <span className={icon ? "sr-only sm:not-sr-only" : undefined}>{label}</span>
      </AButton>
      <dialog ref={dialog} className="m-auto w-[min(92vw,28rem)] border border-line p-0 backdrop:bg-ink/50">
        <div className="p-6">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <p className="mt-2 text-sm text-muted">{description}</p>
          <div className="mt-6 flex justify-end gap-2">
            <AButton tone="outline" onClick={() => dialog.current?.close()} disabled={pending}>
              Annuler
            </AButton>
            <AButton tone="primary" onClick={run} loading={pending}>
              Confirmer
            </AButton>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Applies server field errors (dot paths) to react-hook-form. */
export function applyFieldErrors(fieldErrors: Record<string, string> | undefined, setError: (name: never, e: { message: string }) => void) {
  if (!fieldErrors) return;
  for (const [k, m] of Object.entries(fieldErrors)) setError(k as never, { message: m });
}

const MESSAGES: Record<string, string> = {
  required: "Champ obligatoire.",
  email: "E-mail invalide.",
  url: "URL invalide (https://…).",
  tooShort: "Trop court.",
  tooLong: "Trop long.",
  invalid: "Valeur invalide.",
  price: "Chiffres seulement, sans espace ni devise.",
  analyticsId: "Identifiant invalide, exemple : G-ABC123DEF4.",
  adsId: "Identifiant invalide, exemple : AW-123456789.",
  conversion: "Valeur invalide, exemple : AW-123456789/AbCdEf.",
  verification: "Code invalide : collez le code ou la balise meta entière.",
  time: "Heure invalide.",
  coordinate: "Coordonnée invalide (ex. 33.5731).",
  year: "Année invalide (4 chiffres).",
  country: "Code pays à 2 lettres (ex. MA).",
  urls: "Chaque ligne doit être un lien complet (https://…).",
  hours: "Indiquez une heure d’ouverture avant l’heure de fermeture.",
  jsonld: "JSON invalide : vérifiez les guillemets, les virgules et la présence de « @type ».",
  placeholder: "Remplacez ou supprimez les champs « À REMPLACER ».",
  mismatch: "Les mots de passe ne correspondent pas.",
};
export function msg(m?: string) {
  if (!m) return undefined;
  return MESSAGES[m] ?? m;
}
