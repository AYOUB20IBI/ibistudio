import type { Locale } from "@/i18n/routing";
import { lines, PLAN_KEYS, type PlanKey, type SiteSettings } from "./validation/settings";

export type PriceCurrency = "MAD" | "EUR";

/** Prices are shown in one currency per page: dirhams in French, euros in English and on the page for France. */
export const currencyFor = (locale: Locale): PriceCurrency => (locale === "fr" ? "MAD" : "EUR");

export type PublicPlan = {
  key: PlanKey;
  name: string;
  summary: string;
  features: string[];
  /** null = on quote. */
  amount: number | null;
  price: string | null;
  currency: PriceCurrency;
  monthly: boolean;
  popular: boolean;
};

export function formatPrice(amount: number, currency: PriceCurrency, locale: Locale) {
  const n = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US").format(amount).replace(/\s/g, "\u00a0");
  if (currency === "MAD") return locale === "fr" ? `${n}\u00a0DH` : `MAD\u00a0${n}`;
  return locale === "fr" ? `${n}\u00a0€` : `€${n}`;
}

export function publicPlans(settings: SiteSettings, locale: Locale, currency: PriceCurrency = currencyFor(locale)): PublicPlan[] {
  if (!settings.pricing.enabled) return [];
  return PLAN_KEYS.flatMap((key) => {
    const p = settings.pricing.plans[key];
    if (!p.visible || !p.name[locale]) return [];
    const amount = Number(currency === "MAD" ? p.mad : p.eur) || null;
    return [{
      key, name: p.name[locale], summary: p.summary[locale], features: lines(p.features[locale]),
      amount, price: amount ? formatPrice(amount, currency, locale) : null, currency, monthly: p.monthly, popular: p.popular,
    }];
  });
}

/** Starting price shown on the page of a service. */
const SERVICE_PLAN: Record<string, PlanKey> = { "sites-web": "website", "e-commerce": "shop", "maintenance-securite": "maintenance" };

export const planForService = (settings: SiteSettings, serviceKey: string, locale: Locale) =>
  publicPlans(settings, locale).find((p) => p.key === SERVICE_PLAN[serviceKey] && p.amount) ?? null;
