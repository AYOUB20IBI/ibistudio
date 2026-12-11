import { z } from "zod";
import { emailField, honeypot, optString, optUrl, reqString, V } from "./common";

export const BUDGETS = ["lt_2000", "2000_5000", "5000_10000", "10000_25000", "gt_25000", "tbd"] as const;
export const CURRENCIES = ["MAD", "EUR", "USD"] as const;
export const TIMELINES = ["asap", "one_month", "three_months", "flexible"] as const;
export const CONTACT_METHODS = ["email", "phone", "whatsapp"] as const;

export const quoteStepSchemas = {
  services: z.object({
    serviceIds: z.array(z.uuid()).min(1, { error: V.services }).max(12),
  }),
  project: z.object({
    projectName: reqString(160, 2),
    description: reqString(5000, 20),
    existingUrl: optUrl,
    desiredFeatures: optString(3000),
  }),
  budget: z.object({
    budget: z.enum(BUDGETS, { error: V.required }),
    currency: z.enum(CURRENCIES),
    timeline: z.enum(TIMELINES, { error: V.required }),
  }),
  contact: z.object({
    fullName: reqString(120, 2),
    company: optString(160),
    email: emailField,
    phone: optString(40),
    country: reqString(80, 2),
    preferredContact: z.enum(CONTACT_METHODS),
    consent: z.literal(true, { error: V.consent }),
  }),
};

export const quoteSchema = quoteStepSchemas.services
  .extend(quoteStepSchemas.project.shape)
  .extend(quoteStepSchemas.budget.shape)
  .extend(quoteStepSchemas.contact.shape)
  .extend({ website: honeypot, locale: z.enum(["fr", "en"]) });

export type QuoteInput = z.input<typeof quoteSchema>;
export type QuoteData = z.output<typeof quoteSchema>;

export const contactSchema = z.object({
  fullName: reqString(120, 2),
  email: emailField,
  subject: reqString(200, 3),
  message: reqString(5000, 20),
  consent: z.literal(true, { error: V.consent }),
  website: honeypot,
  locale: z.enum(["fr", "en"]),
});

export type ContactInput = z.input<typeof contactSchema>;

export type FormResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: "validation" | "rateLimited" | "server" | "spam"; fieldErrors?: Record<string, string> };
