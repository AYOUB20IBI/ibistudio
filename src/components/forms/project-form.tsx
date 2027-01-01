"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Check, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { budgetLabel } from "@/lib/budget";
import { BUDGETS, contactSchema } from "@/lib/validation/public-forms";
import { submitContact } from "@/server/actions/public-forms";
import { trackLead } from "@/lib/track";
import { cn } from "@/lib/utils";
import { Honeypot, useFieldError } from "./fields";

// The contact message carries service and budget in its subject line, so the
// existing contact action, storage and notifications are used unchanged.
const formSchema = contactSchema.omit({ subject: true }).extend({ service: z.string().max(120), budget: z.string().max(40) });
type FormInput = z.input<typeof formSchema>;

const control =
  "w-full rounded-lg border border-paper/20 bg-[#1b1b1b] px-3.5 py-3 text-base text-paper placeholder:text-paper/50 transition-colors focus:border-red focus:outline-none focus-visible:ring-2 focus-visible:ring-red aria-[invalid=true]:border-[#ff6b70]";

/** Short project form of the homepage. */
export function ProjectForm({ services }: { services: { id: string; title: string }[] }) {
  const t = useTranslations("cta");
  const tc = useTranslations("contactForm");
  const tq = useTranslations("quoteForm");
  const te = useTranslations("formErrors");
  const fe = useFieldError();
  const locale = useLocale() as "fr" | "en";
  const currency = locale === "en" ? "EUR" : "MAD";
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, formState, setError, reset } = useForm<FormInput>({
    resolver: zodResolver(formSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", service: "", budget: "", message: "", consent: false as unknown as true, website: "", locale },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(({ service, budget, ...values }) =>
    startTransition(async () => {
      const subject = [service || t("subject"), budget && `${t("budget")} : ${budget}`].filter(Boolean).join(" | ").slice(0, 200);
      const res = await submitContact({ ...values, subject });
      if (res.ok) {
        setSent(true);
        trackLead("home");
        reset();
        return;
      }
      for (const [k, message] of Object.entries(res.fieldErrors ?? {})) {
        if (k in values) setError(k as keyof FormInput, { message });
      }
      toast.error(te(res.error));
    }),
  );

  const shell = "relative w-full rounded-xl border border-paper/20 bg-[#101010] p-5 text-paper sm:p-7 lg:max-w-[31rem]";

  if (sent) {
    return (
      <div className={shell} role="status">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-red-fill"><Check className="size-6" aria-hidden /></span>
        <p className="mt-5 text-lead">{tc("success")}</p>
        <Button variant="outline-light" className="mt-7" onClick={() => setSent(false)}>{tq("newRequest")}</Button>
      </div>
    );
  }

  const field = (name: "fullName" | "email" | "message", label: string, input: ReactNode, hint?: string) => (
    <div>
      <label htmlFor={`p-${name}`} className="mb-1.5 block text-[0.95rem] font-medium">{label} <span aria-hidden className="text-red">*</span></label>
      {input}
      {errors[name] ? (
        <p id={`p-${name}-msg`} role="alert" className="mt-1.5 text-sm text-[#ff8a8e]">{fe(errors[name]?.message)}</p>
      ) : (
        hint && <p id={`p-${name}-msg`} className="mt-1.5 text-sm text-paper/65">{hint}</p>
      )}
    </div>
  );
  const aria = (name: "fullName" | "email" | "message", hint = false) => ({
    id: `p-${name}`,
    required: true,
    "aria-invalid": Boolean(errors[name]) || undefined,
    "aria-describedby": errors[name] || hint ? `p-${name}-msg` : undefined,
  });

  return (
    <form noValidate onSubmit={onSubmit} className={shell} aria-labelledby="project-form-title">
      <h3 id="project-form-title" className="text-xl tracking-[-0.02em]">{t("formTitle")}</h3>
      <p className="mt-1 border-b border-paper/15 pb-4 text-sm text-paper/65">{t("formHint")}</p>
      <Honeypot {...register("website")} />
      <div className="mt-5 grid gap-4">
        {field("fullName", tc("fullName"), <input {...aria("fullName")} autoComplete="name" className={control} {...register("fullName")} />)}
        {field("email", tc("email"), <input {...aria("email")} type="email" autoComplete="email" className={control} {...register("email")} />)}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-service" className="mb-1.5 block text-[0.95rem] font-medium">{t("service")}</label>
            <select id="p-service" className={control} {...register("service")}>
              <option value="">{t("unsure")}</option>
              {services.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="p-budget" className="mb-1.5 block text-[0.95rem] font-medium">{t("budget")}</label>
            <select id="p-budget" className={control} {...register("budget")}>
              <option value="">{t("choose")}</option>
              {BUDGETS.map((b) => <option key={b} value={budgetLabel(b, currency, locale)}>{budgetLabel(b, currency, locale)}</option>)}
            </select>
          </div>
        </div>
        {field("message", t("message"), <textarea {...aria("message", true)} rows={4} className={cn(control, "resize-y")} {...register("message")} />, t("messageHint"))}
        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-paper/80">
            <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#F50008]" aria-invalid={Boolean(errors.consent) || undefined} aria-describedby={errors.consent ? "p-consent-msg" : undefined} {...register("consent")} />
            <span>{tc("consent")} <Link href="/confidentialite" target="_blank" className="underline decoration-red underline-offset-4 hover:text-paper">{tq("privacyLink")}</Link></span>
          </label>
          {errors.consent && <p id="p-consent-msg" role="alert" className="mt-1.5 text-sm text-[#ff8a8e]">{fe(errors.consent.message)}</p>}
        </div>
        <Button type="submit" disabled={pending} aria-busy={pending} arrow={!pending} className="w-full">
          {pending ? <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" aria-hidden /> {tc("submitting")}</span> : t("submit")}
        </Button>
      </div>
    </form>
  );
}
