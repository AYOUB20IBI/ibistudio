import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SectionNumber } from "@/components/animation/effects";
import { RevealText } from "@/components/animation/reveal";
import { Accordion } from "@/components/public/accordion";
import { JsonLd } from "@/components/ui/json-ld";
import type { FaqItem } from "@/server/data/public/content";

export async function FaqSection({ locale, items, number = "09" }: { locale: Locale; items: FaqItem[]; number?: string }) {
  if (!items.length) return null;
  const t = await getTranslations({ locale, namespace: "faq" });
  return (
    <section aria-labelledby="faq-title" className="section-pad">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionNumber value={number} label={t("label")} className="mb-8" />
          <RevealText as="h2" text={t("title")} className="text-h2" />
          <p className="mt-8 text-muted">
            {t("intro")}{" "}
            <Link href="/contact" className="font-semibold text-ink underline decoration-red underline-offset-4">
              {t("contact")}
            </Link>
          </p>
        </div>
        <div className="lg:col-span-8">
          <Accordion items={items} />
        </div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
    </section>
  );
}
