/**
 * Budget tiers per currency. The stored value is a tier key; the displayed
 * amounts depend on the chosen currency (EUR / USD tiers are one tenth of MAD).
 */
export type Currency = "MAD" | "EUR" | "USD";
export type BudgetKey = "lt_2000" | "2000_5000" | "5000_10000" | "10000_25000" | "gt_25000" | "tbd";

const TIERS: Record<Currency, [number, number, number, number]> = {
  MAD: [2000, 5000, 10000, 25000],
  EUR: [200, 500, 1000, 2500],
  USD: [200, 500, 1000, 2500],
};

const RANGE: Record<Exclude<BudgetKey, "tbd">, [number | null, number | null]> = {
  lt_2000: [null, 0],
  "2000_5000": [0, 1],
  "5000_10000": [1, 2],
  "10000_25000": [2, 3],
  gt_25000: [3, null],
};

const WORDS = {
  fr: { lt: "Moins de", gt: "Plus de", tbd: "À discuter" },
  en: { lt: "Less than", gt: "More than", tbd: "To be discussed" },
} as const;

/** Amount part only, e.g. "2 000 – 5 000" / "Less than 200". */
export function budgetAmount(key: string, currency: string, locale: "fr" | "en" = "fr"): string {
  const w = WORDS[locale];
  if (key === "tbd" || !(key in RANGE)) return w.tbd;
  const tiers = TIERS[(currency in TIERS ? currency : "MAD") as Currency];
  const nf = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US");
  const n = (i: number) => nf.format(tiers[i]).replace(/ | /g, " ");
  const [lo, hi] = RANGE[key as keyof typeof RANGE];
  if (lo === null && hi !== null) return `${w.lt} ${n(hi)}`;
  if (hi === null && lo !== null) return `${w.gt} ${n(lo)}`;
  return `${n(lo!)} – ${n(hi!)}`;
}

/** Full label with currency, e.g. "2 000 – 5 000 MAD" / "200 – 500 EUR". */
export function budgetLabel(key: string, currency: string, locale: "fr" | "en" = "fr"): string {
  const amount = budgetAmount(key, currency, locale);
  return key === "tbd" ? amount : `${amount} ${currency}`;
}
