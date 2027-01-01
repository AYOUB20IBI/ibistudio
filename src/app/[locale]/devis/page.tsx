import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Breadcrumbs, PageIntro, PAGE_TOP } from "@/components/ui/page-parts";
import { QuoteForm } from "@/components/forms/quote-form";
import { getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import { buildMetadata, pageTexts } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.quote" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/devis", ...pageTexts(settings, "quote", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function QuotePage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav, services] = await Promise.all([
    getTranslations({ locale, namespace: "quotePage" }),
    getTranslations({ locale, namespace: "nav" }),
    listServices(locale),
  ]);
  return (
    <div className={`container-site pb-24 ${PAGE_TOP}`}>
      <PageIntro label={t("label")} title={t("title")} intro={t("intro")}>
        <Breadcrumbs locale={locale} items={[{ label: nav("quote") }]} />
      </PageIntro>
      <div className="mx-auto max-w-4xl py-12 md:py-16">
        <QuoteForm services={services.map((s) => ({ id: s.id, title: s.title, icon: s.icon }))} />
      </div>
    </div>
  );
}
