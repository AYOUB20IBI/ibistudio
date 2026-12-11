import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/i18n/server";
import { LegalPage } from "@/components/public/legal-page";
import { getSiteSettings } from "@/server/data/public/settings";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.privacy" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/confidentialite", title: t("title"), description: t("description"), settings });
}

export default async function Page({ params }: Props) {
  const locale = await resolveLocale(params);
  return <LegalPage locale={locale} kind="privacy" />;
}
