import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail, Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { resolveLocale } from "@/i18n/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs, PageIntro } from "@/components/ui/page-parts";
import { ContactForm } from "@/components/forms/contact-form";
import { SocialIcons } from "@/components/layout/social-icons";
import { getSiteSettings } from "@/server/data/public/settings";
import { buildMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta.contact" }), getSiteSettings()]);
  return buildMetadata({ locale, href: "/contact", title: t("title"), description: t("description"), settings });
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
    <div className="container-site pb-24 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <PageIntro number="01" label={t("label")} title={t("title")} intro={t("intro")} highlight={["écrivez-nous.", "Write"]}>
        <Breadcrumbs locale={locale} items={[{ label: nav("contact") }]} />
      </PageIntro>
      <div className="grid gap-16 py-16 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <aside className="lg:col-span-5">
          <div className="bg-ink p-8 text-paper md:p-10">
            {hasDirect && (
              <>
                <h2 className="eyebrow mb-4 !text-paper/50">{t("direct")}</h2>
                <ul className="mb-8">
                  {settings.email && (
                    <li>
                      <a href={`mailto:${settings.email}`} className={row}>
                        <Mail className="size-5 text-red" aria-hidden />
                        <span><span className="sr-only">{tc("email")}: </span>{settings.email}</span>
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
            <p className="font-display text-xl font-semibold">{t("quoteHint")}</p>
            <Link href="/devis" className="mt-2 inline-flex items-center gap-2 font-display text-lg text-red underline-offset-4 hover:underline">
              {t("quoteLink")} →
            </Link>
            <div className="mt-10">
              <SocialIcons settings={settings} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
