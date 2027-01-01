import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { SplitHeading } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { ButtonLink } from "@/components/ui/button";
import { currencyFor, publicPlans, type PriceCurrency, type PublicPlan } from "@/lib/pricing";
import type { SiteSettings } from "@/lib/validation/settings";
import { cn } from "@/lib/utils";

function Price({ plan, from, month, quote, dark }: { plan: PublicPlan; from: string; month: string; quote: string; dark: boolean }) {
  if (!plan.price) return <p className="font-display text-[2.1rem] font-bold leading-none tracking-[-0.04em]">{quote}</p>;
  return (
    <p>
      <span className={cn("block text-sm", dark ? "text-paper/70" : "text-muted")}>{from}</span>
      <span className="mt-1 block font-display text-[2.1rem] font-bold leading-none tracking-[-0.04em]">
        {plan.price}{plan.monthly && <span className={cn("text-base font-medium tracking-normal", dark ? "text-paper/70" : "text-muted")}> {month}</span>}
      </span>
    </p>
  );
}

/** Starting prices, managed in the back office. `heading` is hidden on the pricing page, which has its own title. */
export async function PricingSection({ locale, settings, currency = currencyFor(locale), heading = true }: { locale: Locale; settings: SiteSettings; currency?: PriceCurrency; heading?: boolean }) {
  const plans = publicPlans(settings, locale, currency);
  if (!plans.length) return null;
  const [t, tc] = await Promise.all([getTranslations({ locale, namespace: "pricing" }), getTranslations({ locale, namespace: "common" })]);
  const projects = plans.filter((p) => !p.monthly);
  const monthly = plans.filter((p) => p.monthly);
  const words = { from: t("from"), month: t("month"), quote: t("onQuote") };

  return (
    <section aria-labelledby="pricing-title" className={cn("section-pad", heading && "border-t border-line")}>
      <div className="container-site">
        {heading ? (
          <div className="mb-10 md:mb-14">
            <Label className="mb-6">{t("label")}</Label>
            <SplitHeading id="pricing-title" className="text-h2 font-bold">{t("title")}</SplitHeading>
            <p className="mt-6 max-w-2xl text-lead text-muted">{t("intro")}</p>
          </div>
        ) : (
          <h2 id="pricing-title" className="sr-only">{t("plans")}</h2>
        )}
        <ul className={cn("grid gap-4 md:grid-cols-2", projects.length > 3 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
          {projects.map((p) => (
            <li key={p.key} className={cn("flex flex-col rounded-xl border p-6 md:p-7", p.popular ? "border-ink bg-ink text-paper" : "border-line bg-paper")}>
              <div className="flex min-h-7 items-start justify-between gap-3">
                <h3 className="text-[1.35rem] font-bold leading-tight tracking-[-0.025em]">{p.name}</h3>
                {p.popular && <span className="shrink-0 rounded-md bg-red-fill px-2 py-1 font-mono text-xs uppercase leading-none text-paper">{t("popular")}</span>}
              </div>
              <p className={cn("mb-6 mt-3", p.popular ? "text-paper/75" : "text-muted")}>{p.summary}</p>
              <Price plan={p} {...words} dark={p.popular} />
              <ul className={cn("my-6 space-y-2.5 border-t pt-6", p.popular ? "border-paper/20" : "border-line")}>
                {p.features.map((f) => <li key={f} className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-red" aria-hidden />{f}</li>)}
              </ul>
              <ButtonLink href="/devis" variant={p.popular ? "primary" : "outline"} className="mt-auto w-full">{tc("requestQuote")}<span className="sr-only"> : {p.name}</span></ButtonLink>
            </li>
          ))}
        </ul>
        {monthly.map((p) => (
          <div key={p.key} className="mt-4 grid gap-6 rounded-xl border border-line bg-mist p-6 md:p-7 lg:grid-cols-[1.2fr_2fr_auto] lg:items-center lg:gap-10">
            <div>
              <h3 className="text-[1.35rem] font-bold leading-tight tracking-[-0.025em]">{p.name}</h3>
              <p className="mt-2 text-muted">{p.summary}</p>
            </div>
            <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {p.features.map((f) => <li key={f} className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-red" aria-hidden />{f}</li>)}
            </ul>
            <Price plan={p} {...words} dark={false} />
          </div>
        ))}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-3xl text-muted">{settings.pricing.note[locale]}</p>
          {heading && <ButtonLink href="/tarifs" variant="ghost">{t("details")}</ButtonLink>}
        </div>
      </div>
    </section>
  );
}
