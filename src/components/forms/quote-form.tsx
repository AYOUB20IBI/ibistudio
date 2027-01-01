"use client";

import { useRef, useState, useTransition } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ServiceIcon } from "@/components/public/service-icon";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/animation/gsap";
import {
  BUDGETS,
  CONTACT_METHODS,
  CURRENCIES,
  TIMELINES,
  quoteSchema,
  type QuoteInput,
} from "@/lib/validation/public-forms";
import { submitQuote } from "@/server/actions/public-forms";
import { trackLead } from "@/lib/track";
import { cn } from "@/lib/utils";
import { budgetAmount, budgetLabel } from "@/lib/budget";
import { ChoiceCard, Field, Honeypot, Input, Textarea, useFieldError } from "./fields";

type ServiceOption = { id: string; title: string; icon: string };

const STEPS = ["services", "project", "budget", "contact"] as const;
const STEP_FIELDS: Record<(typeof STEPS)[number], FieldPath<QuoteInput>[]> = {
  services: ["serviceIds"],
  project: ["projectName", "description", "existingUrl", "desiredFeatures"],
  budget: ["budget", "currency", "timeline"],
  contact: ["fullName", "company", "email", "phone", "country", "preferredContact", "consent"],
};

export function QuoteForm({ services }: { services: ServiceOption[] }) {
  const t = useTranslations("quoteForm");
  const tt = useTranslations("timelines");
  const tm = useTranslations("contactMethods");
  const te = useTranslations("formErrors");
  const fe = useFieldError();
  const locale = useLocale() as "fr" | "en";
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<{ reference: string; emailSent: boolean } | null>(null);
  const [pending, startTransition] = useTransition();
  const panel = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const form = useForm<QuoteInput>({
    resolver: zodResolver(quoteSchema),
    mode: "onTouched",
    defaultValues: {
      serviceIds: [],
      projectName: "",
      description: "",
      existingUrl: "",
      desiredFeatures: "",
      currency: locale === "en" ? "EUR" : "MAD",
      preferredContact: "email",
      fullName: "",
      company: "",
      email: "",
      phone: "",
      country: "",
      consent: false as unknown as true,
      website: "",
      locale,
    },
  });
  const { register, control, setValue, formState, trigger, getValues, setError } = form;
  const errors = formState.errors;
  const values = useWatch({ control });

  useGSAP(
    () => {
      if (!panel.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(panel.current, { autoAlpha: 0, x: 24, duration: 0.6, ease: "expo.out" });
    },
    { dependencies: [step, result] },
  );

  const scrollTop = () => top.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });

  async function next() {
    const valid = await trigger(STEP_FIELDS[STEPS[step]], { shouldFocus: true });
    if (valid) {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
      scrollTop();
    }
  }

  function back() {
    setStep((s) => Math.max(0, s - 1));
    scrollTop();
  }

  function onSubmit() {
    startTransition(async () => {
      const valid = await trigger(undefined, { shouldFocus: true });
      if (!valid) return;
      const res = await submitQuote(getValues());
      if (res.ok) {
        setResult(res.data);
        trackLead("quote");
        scrollTop();
        return;
      }
      if (res.error === "validation" && res.fieldErrors) {
        for (const [key, message] of Object.entries(res.fieldErrors)) {
          setError(key as FieldPath<QuoteInput>, { message });
        }
        const firstStep = STEPS.findIndex((s) => STEP_FIELDS[s].some((f) => res.fieldErrors?.[f]));
        if (firstStep >= 0) setStep(firstStep);
      }
      toast.error(te(res.error));
    });
  }

  if (!services.length) {
    return <p className="rounded-xl bg-mist px-8 py-16 text-center text-muted">{t("noServices")}</p>;
  }

  if (result) {
    const selected = services.filter((s) => values.serviceIds?.includes(s.id));
    return (
      <div ref={panel} className="rounded-xl border border-ink p-6 md:p-14" aria-live="polite">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-red-fill text-paper">
          <Check className="size-7" aria-hidden />
        </span>
        <h2 className="mt-8 text-h3">{t("successTitle")}</h2>
        <p className="mt-4 text-lead">{t("successText", { reference: result.reference })}</p>
        {result.emailSent && <p className="mt-2 text-muted">{t("successEmail")}</p>}
        <dl className="mt-10 divide-y divide-line border-y border-line">
          <SummaryRow label={t("steps.services")} value={selected.map((s) => s.title).join(", ")} />
          <SummaryRow label={t("projectName")} value={values.projectName ?? ""} />
          <SummaryRow
            label={t("budget")}
            value={values.budget ? budgetLabel(values.budget, values.currency ?? "MAD", locale === "en" ? "en" : "fr") : ""}
          />
          <SummaryRow label={t("timeline")} value={values.timeline ? tt(values.timeline) : ""} />
          <SummaryRow label={t("email")} value={values.email ?? ""} />
        </dl>
        <Button
          variant="outline"
          className="mt-10"
          onClick={() => {
            form.reset();
            setResult(null);
            setStep(0);
          }}
        >
          {t("newRequest")}
        </Button>
      </div>
    );
  }

  const current = STEPS[step];
  const progress = ((step + 1) / (STEPS.length + 1)) * 100;

  return (
    <div ref={top} className="scroll-mt-28">
      {/* Stepper */}
      <div className="mb-12">
        <p className="mb-4 font-mono text-sm text-muted" aria-live="polite">
          {t("stepOf", { current: step + 1, total: STEPS.length + 1 })} — {t(`steps.${current}`)}
        </p>
        <div className="h-[3px] w-full bg-line" aria-hidden>
          <div className="h-full bg-red transition-[width] duration-700 ease-out-expo" style={{ width: `${progress}%` }} />
        </div>
        <ol className="mt-4 hidden grid-cols-5 gap-2 md:grid">
          {[...STEPS, "confirmation" as const].map((s, i) => (
            <li key={s} className={cn("font-mono text-xs", i <= step ? "text-ink" : "text-muted")}>
              {String(i + 1).padStart(2, "0")} {t(`steps.${s}`)}
            </li>
          ))}
        </ol>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEPS.length - 1) void next();
          else onSubmit();
        }}
        className="relative"
      >
        <Honeypot {...register("website")} />
        <div ref={panel} key={current}>
          {current === "services" && (
            <fieldset>
              <legend className="text-h3">{t("servicesTitle")}</legend>
              <p className="mt-3 text-muted">{t("servicesHint")}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2" role="group" aria-describedby={errors.serviceIds ? "services-error" : undefined}>
                {services.map((s) => {
                  const checked = values.serviceIds?.includes(s.id) ?? false;
                  return (
                    <ChoiceCard
                      key={s.id}
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const cur = getValues("serviceIds") ?? [];
                        setValue("serviceIds", checked ? cur.filter((id) => id !== s.id) : [...cur, s.id], {
                          shouldValidate: formState.isSubmitted || Boolean(errors.serviceIds),
                        });
                      }}
                    >
                      <ServiceIcon name={s.icon} className={cn("size-6 shrink-0", checked ? "text-red" : "text-ink")} />
                      <span className="font-display font-semibold">{s.title}</span>
                      {checked && <Check className="ml-auto size-5 text-red" aria-hidden />}
                    </ChoiceCard>
                  );
                })}
              </div>
              {errors.serviceIds && (
                <p id="services-error" role="alert" className="mt-4 text-sm font-medium text-red-text">
                  {fe(errors.serviceIds.message)}
                </p>
              )}
            </fieldset>
          )}

          {current === "project" && (
            <fieldset className="grid gap-8">
              <legend className="text-h3 mb-2">{t("projectTitle")}</legend>
              <Field id="projectName" label={t("projectName")} required error={fe(errors.projectName?.message)}>
                <Input id="projectName" autoComplete="off" invalid={!!errors.projectName} describedBy="projectName-error" {...register("projectName")} />
              </Field>
              <Field id="description" label={t("description")} required hint={t("descriptionHint")} error={fe(errors.description?.message)}>
                <Textarea id="description" rows={6} invalid={!!errors.description} describedBy="description-hint description-error" {...register("description")} />
              </Field>
              <Field id="existingUrl" label={t("existingUrl")} error={fe(errors.existingUrl?.message)}>
                <Input id="existingUrl" type="url" inputMode="url" placeholder="https://" invalid={!!errors.existingUrl} {...register("existingUrl")} />
              </Field>
              <Field id="desiredFeatures" label={t("desiredFeatures")} error={fe(errors.desiredFeatures?.message)}>
                <Textarea id="desiredFeatures" rows={4} {...register("desiredFeatures")} />
              </Field>
            </fieldset>
          )}

          {current === "budget" && (
            <div className="grid gap-12">
              <h2 className="text-h3">{t("budgetTitle")}</h2>
              <fieldset>
                <legend className="mb-4 font-display font-medium">{t("currency")}</legend>
                <div className="flex flex-wrap gap-2">
                  {CURRENCIES.map((c) => (
                    <ChoiceCard key={c} type="radio" value={c} checked={values.currency === c} className="min-h-12 px-6 py-2" {...register("currency")}>
                      <span className="font-mono text-sm">{c}</span>
                    </ChoiceCard>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted">{t("currencyHint")}</p>
              </fieldset>
              <fieldset aria-describedby={errors.budget ? "budget-error" : undefined}>
                <legend className="mb-4 font-display font-medium">
                  {t("budget")} <span className="text-red-text" aria-hidden>*</span>
                </legend>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {BUDGETS.map((b) => (
                    <ChoiceCard key={b} type="radio" value={b} checked={values.budget === b} {...register("budget")}>
                      <span className="font-display font-semibold">
                        {budgetAmount(b, values.currency ?? "MAD", locale === "en" ? "en" : "fr")} {b !== "tbd" && <span className="font-mono text-xs opacity-70">{values.currency}</span>}
                      </span>
                    </ChoiceCard>
                  ))}
                </div>
                {errors.budget && <p id="budget-error" role="alert" className="mt-3 text-sm font-medium text-red-text">{fe(errors.budget.message)}</p>}
              </fieldset>
              <fieldset aria-describedby={errors.timeline ? "timeline-error" : undefined}>
                <legend className="mb-4 font-display font-medium">
                  {t("timeline")} <span className="text-red-text" aria-hidden>*</span>
                </legend>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {TIMELINES.map((tl) => (
                    <ChoiceCard key={tl} type="radio" value={tl} checked={values.timeline === tl} {...register("timeline")}>
                      <span className="font-display font-semibold">{tt(tl)}</span>
                    </ChoiceCard>
                  ))}
                </div>
                {errors.timeline && <p id="timeline-error" role="alert" className="mt-3 text-sm font-medium text-red-text">{fe(errors.timeline.message)}</p>}
              </fieldset>
            </div>
          )}

          {current === "contact" && (
            <fieldset className="grid gap-8 md:grid-cols-2">
              <legend className="text-h3 mb-2 md:col-span-2">{t("contactTitle")}</legend>
              <Field id="fullName" label={t("fullName")} required error={fe(errors.fullName?.message)}>
                <Input id="fullName" autoComplete="name" invalid={!!errors.fullName} {...register("fullName")} />
              </Field>
              <Field id="company" label={t("company")} error={fe(errors.company?.message)}>
                <Input id="company" autoComplete="organization" {...register("company")} />
              </Field>
              <Field id="email" label={t("email")} required error={fe(errors.email?.message)}>
                <Input id="email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
              </Field>
              <Field id="phone" label={t("phone")} error={fe(errors.phone?.message)}>
                <Input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
              </Field>
              <Field id="country" label={t("country")} required error={fe(errors.country?.message)}>
                <Input id="country" autoComplete="country-name" invalid={!!errors.country} {...register("country")} />
              </Field>
              <fieldset>
                <legend className="mb-3 font-display font-medium">{t("preferredContact")}</legend>
                <div className="flex flex-wrap gap-2">
                  {CONTACT_METHODS.map((m) => (
                    <ChoiceCard key={m} type="radio" value={m} checked={values.preferredContact === m} className="min-h-12 py-2" {...register("preferredContact")}>
                      <span className="text-sm font-medium">{tm(m)}</span>
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
              <div className="md:col-span-2">
                <label className="flex cursor-pointer items-start gap-4">
                  <input
                    type="checkbox"
                    className="mt-1 size-5 shrink-0 accent-[#F50008]"
                    aria-invalid={!!errors.consent || undefined}
                    aria-describedby={errors.consent ? "consent-error" : undefined}
                    {...register("consent")}
                  />
                  <span className="text-[0.98rem] text-graphite">
                    {t("consent")}{" "}
                    <Link href="/confidentialite" target="_blank" className="underline decoration-red underline-offset-4">
                      {t("privacyLink")}
                    </Link>
                  </span>
                </label>
                {errors.consent && <p id="consent-error" role="alert" className="mt-2 text-sm font-medium text-red-text">{fe(errors.consent.message)}</p>}
              </div>
            </fieldset>
          )}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          {step > 0 ? (
            <Button variant="ghost" onClick={back} disabled={pending}>
              ← {t("back")}
            </Button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <Button type="submit" variant="dark" arrow>
              {t("next")}
            </Button>
          ) : (
            <Button type="submit" disabled={pending} aria-busy={pending}>
              {pending ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" aria-hidden /> {t("submitting")}
                </span>
              ) : (
                t("submit")
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="sm:col-span-2">{value}</dd>
    </div>
  );
}
