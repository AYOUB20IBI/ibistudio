import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SplitHeading } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { Accordion } from "@/components/public/accordion";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import type { FaqItem } from "@/server/data/public/content";

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export async function FaqSection({ locale, items, schema }: { locale: Locale; items: FaqItem[]; schema: boolean }) {
  if (!items.length) return null;
  const t = await getTranslations({ locale, namespace: "faq" });
  return (
    <section aria-labelledby="faq-title" className="section-pad border-t border-line">
      <div className="container-site grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Label className="mb-6">{t("label")}</Label>
          <SplitHeading id="faq-title" className="max-w-[12ch] text-h2 font-bold">{t("title")}</SplitHeading>
          <p className="mt-6 max-w-lg text-lead text-muted">{t("intro")}</p>
          <div className="mt-10 max-w-lg rounded-xl border border-line p-6">
            <p className="font-display text-xl font-semibold tracking-[-0.02em]">{t("helpTitle")}</p>
            <p className="mt-1.5 text-muted">{t("helpText")}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/contact">{t("contact")}</ButtonLink>
              <ButtonLink href="/devis" variant="outline">{t("start")}</ButtonLink>
            </div>
          </div>
        </div>
        <Accordion items={items} />
      </div>
      {schema && <JsonLd data={faqJsonLd(items)} />}
    </section>
  );
}
