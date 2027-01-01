import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail, Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { resolveLocale } from "@/i18n/server";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumbs, PageIntro, PAGE_TOP } from "@/components/ui/page-parts";
import { ContactForm } from "@/components/forms/contact-form";
import { SocialIcons } from "@/components/layout/social-icons";
import { getSiteSettings } from "@/server/data/public/settings";
import { JsonLd } from "@/components/ui/json-ld";
import { aboutNode, graph } from "@/lib/schema";
import { buildMetadata, pageTexts } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.contact" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/contact", ...pageTexts(settings, "contact", locale, { title: t("title"), description: t("description") }), settings });
}

export default async function ContactPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const [t, nav, tc, settings] = await Promise.all([
    getTranslations({ locale, namespace: "contactPage" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "common" }),
    getSiteSettings(),
  ]);
  const wa = whatsappLink(settings.whatsapp);
  const hasDirect = Boolean(settings.email || settings.phone || wa);
  const row = "group flex items-center gap-4 border-b border-paper/15 py-5 transition-colors hover:text-red";

  return (
    <div className={`container-site pb-24 ${PAGE_TOP}`}>
      <PageIntro label={t("label")} title={t("title")} intro={t("intro")}>
        <Breadcrumbs locale={locale} items={[{ label: nav("contact") }]} />
      </PageIntro>
      <div className="grid gap-12 py-12 md:py-16 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <aside className="lg:col-span-5">
          <div className="rounded-xl bg-ink p-7 text-paper md:p-10 lg:sticky lg:top-24">
            {hasDirect && (
              <>
                <h2 className="mb-3 text-xl">{t("direct")}</h2>
                <ul className="mb-8">
                  {settings.email && (
                    <li>
                      <a href={`mailto:${settings.email}`} className={row}>
                        <Mail className="size-5 text-red" aria-hidden />
                        <span className="min-w-0 wrap-anywhere"><span className="sr-only">{tc("email")}: </span>{settings.email}</span>
                      </a>
                    </li>
                  )}
                  {settings.phone && (
                    <li>
                      <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className={row}>
                        <Phone className="size-5 text-red" aria-hidden />
                        <span><span className="sr-only">{tc("phone")}: </span>{settings.phone}</span>
                      </a>
                    </li>
                  )}
                  {wa && (
                    <li>
                      <a href={wa} target="_blank" rel="noopener noreferrer" className={row}>
                        <SiWhatsapp className="size-5 text-red" aria-hidden />
                        <span>{tc("whatsapp")}</span>
                      </a>
                    </li>
                  )}
                </ul>
              </>
            )}
            <h2 className="text-h3 font-bold">{t("quoteHint")}</h2>
            <p className="mt-3 text-paper/75">{t("quoteText")}</p>
            <ButtonLink href="/devis" className="mt-6">{nav("quote")}</ButtonLink>
            <div className="mt-10">
              <SocialIcons settings={settings} />
            </div>
          </div>
        </aside>
      </div>
      {settings.seo.schemas.organization && <JsonLd data={graph(aboutNode("ContactPage", settings, locale, { title: t("title"), description: t("intro"), href: "/contact" }))} />}
    </div>
  );
}
