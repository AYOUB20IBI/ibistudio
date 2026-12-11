"use client";

import { useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Controller, get, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { Save } from "lucide-react";
import type { ActionResult } from "@/server/actions/admin/result";
import { ImageField } from "./media";
import { slugify } from "@/lib/utils";
import { ACheckbox, AButton, AField, AInput, ASelect, ATextarea, msg } from "./ui";

type Form<T extends FieldValues, O> = UseFormReturn<T, unknown, O>;

type TextOpts = {
  hint?: string;
  type?: string;
  placeholder?: string;
  className?: string;
  textarea?: boolean;
  rows?: number;
  mono?: boolean;
  autoComplete?: string;
};

/**
 * Render helpers bound to a react-hook-form instance. They return JSX (not components),
 * so inputs keep their identity and focus across renders.
 */
export function formKit<T extends FieldValues, O>(form: Form<T, O>) {
  const err = (name: string) => msg((get(form.formState.errors, name) as { message?: string } | undefined)?.message);

  const text = (name: Path<T>, label: string, o: TextOpts = {}) => {
    const e = err(name);
    const common = { id: name, "aria-invalid": !!e, placeholder: o.placeholder, className: o.mono ? "font-mono text-sm" : undefined };
    return (
      <AField label={label} htmlFor={name} error={e} hint={o.hint} className={o.className}>
        {o.textarea ? (
          <ATextarea rows={o.rows ?? 5} {...common} {...form.register(name)} />
        ) : (
          <AInput
            type={o.type ?? "text"}
            autoComplete={o.autoComplete}
            {...common}
            {...form.register(name, o.type === "number" ? { valueAsNumber: true } : undefined)}
          />
        )}
      </AField>
    );
  };

  const select = (name: Path<T>, label: string, options: { value: string; label: string }[], o: { empty?: string; nullable?: boolean; className?: string; hint?: string } = {}) => {
    const e = err(name);
    return (
      <AField label={label} htmlFor={name} error={e} className={o.className} hint={o.hint}>
        <ASelect id={name} aria-invalid={!!e} {...form.register(name, o.nullable ? { setValueAs: (v: string) => v || null } : undefined)}>
          {o.empty !== undefined && <option value="">{o.empty}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </ASelect>
      </AField>
    );
  };

  const check = (name: Path<T>, label: string) => <ACheckbox label={label} {...form.register(name)} />;

  const image = (name: Path<T>, label: string, hint?: string) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => <ImageField label={label} hint={hint} value={(field.value as string) ?? ""} onChange={field.onChange} />}
    />
  );

  return { err, text, select, check, image };
}

const STATUS_OPTIONS = [
  { value: "draft", label: "Brouillon" },
  { value: "published", label: "Publié" },
];
export { STATUS_OPTIONS };

/** Submits to a save action, maps server field errors and navigates after creation. */
export function useSave<T extends FieldValues, O>(form: Form<T, O>, opts: { id: string | null; base: string; save: (id: string | null, values: O) => Promise<ActionResult<{ id: string }>> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const onSubmit = form.handleSubmit(
    (values) =>
      start(async () => {
        const res = await opts.save(opts.id, values);
        if (!res.ok) {
          toast.error(res.error);
          for (const [k, m] of Object.entries(res.fieldErrors ?? {})) form.setError(k as Path<T>, { message: m });
          return;
        }
        toast.success(res.message ?? "Enregistré.");
        if (!opts.id && res.data) router.replace(`${opts.base}/${res.data.id}`);
        else router.refresh();
      }),
    () => toast.error("Vérifiez les champs signalés (pensez aux deux langues)."),
  );
  return { onSubmit, pending };
}

export function FormActions({ pending, children }: { pending: boolean; children?: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
      {children}
      <AButton type="submit" tone="primary" loading={pending}>
        <Save className="size-4" aria-hidden /> Enregistrer
      </AButton>
    </div>
  );
}

/** Error dots for FR/EN tabs. */
export function localeErrors(errors: unknown) {
  const t = (errors as { translations?: { fr?: unknown; en?: unknown } })?.translations;
  return { fr: !!t?.fr, en: !!t?.en };
}

/** "Generate from title" helper for slug fields. */
export function SlugFromTitle<T extends FieldValues, O>({ form, from, to }: { form: Form<T, O>; from: Path<T>; to: Path<T> }) {
  return (
    <button
      type="button"
      className="self-start font-mono text-[0.7rem] uppercase tracking-wider text-muted hover:text-red"
      onClick={() => form.setValue(to, slugify(String(form.getValues(from) ?? "")) as never, { shouldValidate: true, shouldDirty: true })}
    >
      Générer le slug depuis le titre
    </button>
  );
}
