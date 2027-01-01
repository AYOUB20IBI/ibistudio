import type { ReactNode } from "react";
import NextLink from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowUp } from "lucide-react";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Logo } from "@/components/brand/logo";
import { DraftArrow, RedBands } from "@/components/brand/graphics";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentYear, getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import { hasTracking } from "@/lib/validation/settings";
import { safeExternalUrl, whatsappLink } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";
import { SocialIcons } from "./social-icons";
import { NoBreak } from "@/components/ui/no-break";
import { ConsentLink } from "@/components/tracking/consent-link";
import { FooterWord } from "./footer-word";

const link = "inline-flex min-h-9 items-center text-paper/75 transition-colors hover:text-paper";

export async function Footer({ locale }: { locale: Locale }) {
  const [t, nav, settings, services, year] = await Promise.all([
    getTranslations({ locale, namespace: "footer" }),
    getTranslations({ locale, namespace: "nav" }),
    getSiteSettings(),
    listServices(locale),
    getCurrentYear(),
  ]);
  const wa = whatsappLink(settings.whatsapp);
  const maps = safeExternalUrl(settings.business.googleProfileUrl);
  const review = safeExternalUrl(settings.business.googleReviewUrl);
  const tel = settings.phone.replace(/\s+/g, "");
  const direct = [settings.email, settings.phone].filter(Boolean).join("  •  ");

  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="tech-grid absolute inset-0 [--grid-line:rgb(255_255_255/0.045)]" aria-hidden />
      <div className="container-site relative">
        <div className="grid items-center gap-10 border-x border-paper/10 px-0 py-14 md:px-6 md:py-20 lg:grid-cols-2">
          <div>
            <Logo variant="dark" markClassName="size-11" className="[&>span]:text-[1.8rem]" />
            <p className="mt-6 max-w-md text-paper/70"><NoBreak>{settings.description[locale]}</NoBreak></p>
          </div>
          <div className="w-full rounded-xl border border-paper/15 bg-[#121212] p-5 lg:max-w-xl lg:justify-self-end">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-display text-xl font-semibold tracking-[-0.02em]">{t("ctaTitle")}</p>
              <ButtonLink href="/devis" className="min-h-11 py-2">{nav("quote")}</ButtonLink>
            </div>
            <p className="mt-4 border-t border-paper/15 pt-4 text-sm text-paper/70">{direct || settings.address[locale] || t("location")}</p>
          </div>
        </div>
      </div>

      <div className="relative border-y border-paper/10">
        <div className="container-site">
          <div className="grid border-x border-paper/10 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1.15fr_1fr]">
            <Column title={t("services")}>
              {services.map((s) => (
                <li key={s.id}>
                  <Link className={link} href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}>{s.title}</Link>
                </li>
              ))}
            </Column>
            <Column title={t("navigation")}>
              <li><Link className={link} href="/">{nav("home")}</Link></li>
              <li><Link className={link} href="/services">{nav("services")}</Link></li>
              <li><Link className={link} href="/projets">{nav("projects")}</Link></li>
              {settings.pricing.enabled && <li><Link className={link} href="/tarifs">{nav("pricing")}</Link></li>}
              <li><Link className={link} href="/blog">{nav("blog")}</Link></li>
              <li><Link className={link} href="/devis">{nav("quote")}</Link></li>
            </Column>
            <Column title={t("contact")}>
              {settings.email && <li><a className={link} href={`mailto:${settings.email}`}>{settings.email}</a></li>}
              {tel && <li><a className={link} href={`tel:${tel}`}>{settings.phone}</a></li>}
              {wa && <li><a className={link} href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
              <li><Link className={link} href="/contact">{t("form")}</Link></li>
              <li className="py-1.5 text-paper/75">{settings.address[locale] || t("location")}</li>
              {maps && <li><a className={link} href={maps} target="_blank" rel="noopener noreferrer">{t("googleProfile")}</a></li>}
              {review && <li><a className={link} href={review} target="_blank" rel="noopener noreferrer">{t("googleReview")}</a></li>}
              <li className="pt-3">
                <h3 className="sr-only">{t("follow")}</h3>
                <SocialIcons settings={settings} />
              </li>
            </Column>
            <Column title={t("studio")}>
              <li><Link className={link} href="/studio">{t("about")}</Link></li>
              <li><NextLink className={link} href={`${getPathname({ locale, href: "/studio" })}#methode`}>{t("method")}</NextLink></li>
              <li><Link className={link} href="/developpeur-web-france">{t("france")}</Link></li>
              <li className="-ml-1.5"><LocaleSwitcher dark /></li>
            </Column>
          </div>
        </div>
      </div>

      <div className="container-site relative flex flex-col gap-3 py-6 text-sm text-paper/70 md:flex-row md:items-center md:justify-between">
        <p>© {year} {settings.studioName}. {t("rights")}</p>
        <div className="flex flex-wrap items-center gap-x-6">
          <Link className={link} href="/mentions-legales">{t("legal")}</Link>
          <Link className={link} href="/confidentialite">{t("privacy")}</Link>
          {hasTracking(settings) && <ConsentLink label={t("cookies")} className={link} />}
          <a href="#top" className={`${link} gap-2`}><ArrowUp className="size-4" aria-hidden /> {t("backToTop")}</a>
        </div>
      </div>

      <div className="relative h-[27vw] md:h-[22vw] border-t border-paper/10">
        <DraftArrow className="absolute left-[6vw] top-1/2 hidden text-paper/50 md:block" />
        <RedBands className="opacity-95" />
        <FooterWord />
      </div>
    </footer>
  );
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-paper/10 py-8 max-sm:border-b max-sm:last:border-b-0 sm:border-l sm:px-6 sm:py-10 sm:first:border-l-0">
      <h2 className="mb-4 flex items-center gap-2 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.06em]">
        {title} <span aria-hidden className="size-1.5 bg-red" />
      </h2>
      <ul>{children}</ul>
    </div>
  );
}
