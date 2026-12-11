import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { Breadcrumbs, PageIntro } from "@/components/ui/page-parts";
import { QuoteForm } from "@/components/forms/quote-form";
import { getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.quote" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/devis", title: t("title"), description: t("description"), settings });
}

export default async function QuotePage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav, services] = await Promise.all([
    getTranslations({ locale, namespace: "quotePage" }),
    getTranslations({ locale, namespace: "nav" }),
    listServices(locale),
  ]);
  return (
    <div className="container-site pb-24 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <PageIntro number="01" label={t("label")} title={t("title")} intro={t("intro")} highlight={["projet.", "project."]}>
        <Breadcrumbs locale={locale} items={[{ label: nav("quote") }]} />
      </PageIntro>
      <div className="mx-auto max-w-4xl py-16 md:py-20">
        <QuoteForm services={services.map((s) => ({ id: s.id, title: s.title, icon: s.icon }))} />
      </div>
    </div>
  );
}
