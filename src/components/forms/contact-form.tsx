"use client";

import { useState, useTransition } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { trackLead } from "@/lib/track";
import { Button } from "@/components/ui/button";
import { contactSchema, type ContactInput } from "@/lib/validation/public-forms";
import { submitContact } from "@/server/actions/public-forms";
import { Field, Honeypot, Input, Textarea, useFieldError } from "./fields";

export function ContactForm() {
  const t = useTranslations("contactForm");
  const tq = useTranslations("quoteForm");
  const te = useTranslations("formErrors");
  const tcm = useTranslations("common");
  const fe = useFieldError();
  const locale = useLocale() as "fr" | "en";
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, formState, setError, reset } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", subject: "", message: "", consent: false as unknown as true, website: "", locale },
  });
  const errors = formState.errors;

  const onSubmit = handleSubmit((values) =>
    startTransition(async () => {
      const res = await submitContact(values);
      if (res.ok) {
        setSent(true);
        trackLead("contact");
        reset();
        return;
      }
      if (res.fieldErrors) {
        for (const [k, m] of Object.entries(res.fieldErrors)) setError(k as FieldPath<ContactInput>, { message: m });
      }
      toast.error(te(res.error));
    }),
  );

  if (sent) {
    return (
      <div className="rounded-xl border border-ink p-8 md:p-12" role="status">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-red-fill text-paper">
          <Check className="size-6" aria-hidden />
        </span>
        <p className="mt-6 text-lead">{t("success")}</p>
        <Button variant="outline" className="mt-8" onClick={() => setSent(false)}>
          {tcm("backToForm")}
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="relative grid gap-6 md:grid-cols-2">
      <Honeypot {...register("website")} />
      <Field id="c-fullName" label={t("fullName")} required error={fe(errors.fullName?.message)}>
        <Input id="c-fullName" autoComplete="name" invalid={!!errors.fullName} {...register("fullName")} />
      </Field>
      <Field id="c-email" label={t("email")} required error={fe(errors.email?.message)}>
        <Input id="c-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="c-subject" label={t("subject")} required error={fe(errors.subject?.message)} className="md:col-span-2">
        <Input id="c-subject" invalid={!!errors.subject} {...register("subject")} />
      </Field>
      <Field id="c-message" label={t("message")} required error={fe(errors.message?.message)} className="md:col-span-2">
        <Textarea id="c-message" rows={7} invalid={!!errors.message} {...register("message")} />
      </Field>
      <div className="md:col-span-2">
        <label className="flex cursor-pointer items-start gap-4">
          <input
            type="checkbox"
            className="mt-1 size-5 shrink-0 accent-[#F50008]"
            aria-invalid={!!errors.consent || undefined}
            aria-describedby={errors.consent ? "c-consent-error" : undefined}
            {...register("consent")}
          />
          <span className="text-[0.98rem] text-graphite">
            {t("consent")}{" "}
            <Link href="/confidentialite" target="_blank" className="underline decoration-red underline-offset-4">
              {tq("privacyLink")}
            </Link>
          </span>
        </label>
        {errors.consent && (
          <p id="c-consent-error" role="alert" className="mt-2 text-sm font-medium text-red-text">
            {fe(errors.consent.message)}
          </p>
        )}
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending} aria-busy={pending} arrow={!pending}>
          {pending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" aria-hidden /> {t("submitting")}
            </span>
          ) : (
            t("submit")
          )}
        </Button>
      </div>
    </form>
  );
}
