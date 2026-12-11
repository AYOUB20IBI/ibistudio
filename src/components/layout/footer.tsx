import { getTranslations } from "next-intl/server";
import { ArrowUp } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Logo, LogoMark } from "@/components/brand/logo";
import { Reveal } from "@/components/animation/reveal";
import { getCurrentYear, getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import { whatsappLink } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";
import { SocialIcons } from "./social-icons";

export async function Footer({ locale }: { locale: Locale }) {
  const [t, nav, settings, services, year] = await Promise.all([
    getTranslations({ locale, namespace: "footer" }),
    getTranslations({ locale, namespace: "nav" }),
    getSiteSettings(),
    listServices(locale),
    getCurrentYear(),
  ]);
  const wa = whatsappLink(settings.whatsapp);
  const linkCls = "link-underline text-paper/75 transition-colors hover:text-paper";

  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <Reveal className="container-site pb-10 pt-20 md:pt-28" stagger={0.06}>
        <div className="grid gap-14 border-b border-paper/15 pb-16 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-4">
            <Logo variant="dark" />
            <p className="mt-6 max-w-sm text-paper/70">{settings.description[locale]}</p>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-red">{settings.slogan[locale]}</p>
          </div>

          <div data-reveal className="lg:col-span-2">
            <h2 className="eyebrow mb-5 !text-paper/50">{t("navigation")}</h2>
            <ul className="space-y-3">
              <li><Link className={linkCls} href="/">{nav("home")}</Link></li>
              <li><Link className={linkCls} href="/services">{nav("services")}</Link></li>
              <li><Link className={linkCls} href="/projets">{nav("projects")}</Link></li>
              <li><Link className={linkCls} href="/branding">{nav("branding")}</Link></li>
              <li><Link className={linkCls} href="/studio">{nav("studio")}</Link></li>
              <li><Link className={linkCls} href="/blog">{nav("blog")}</Link></li>
              <li><Link className={linkCls} href="/contact">{nav("contact")}</Link></li>
            </ul>
          </div>

          <div data-reveal className="lg:col-span-3">
            <h2 className="eyebrow mb-5 !text-paper/50">{t("services")}</h2>
            <ul className="space-y-3">
              {services.map((s) => (
                <li key={s.id}>
                  <Link className={linkCls} href={{ pathname: "/services/[slug]", params: { slug: s.slug } }}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div data-reveal className="lg:col-span-3">
            <h2 className="eyebrow mb-5 !text-paper/50">{t("contact")}</h2>
            <ul className="space-y-3">
              {settings.email && (
                <li><a className={linkCls} href={`mailto:${settings.email}`}>{settings.email}</a></li>
              )}
              {settings.phone && (
                <li><a className={linkCls} href={`tel:${settings.phone.replace(/\s+/g, "")}`}>{settings.phone}</a></li>
              )}
              {wa && (
                <li><a className={linkCls} href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              )}
              {settings.address[locale] && <li className="text-paper/60">{settings.address[locale]}</li>}
              <li>
                <Link href="/devis" className="mt-2 inline-flex items-center gap-2 font-display font-semibold text-red hover:text-paper">
                  {nav("quote")} →
                </Link>
              </li>
            </ul>
            <div className="mt-8">
              <h2 className="sr-only">{t("follow")}</h2>
              <SocialIcons settings={settings} />
            </div>
          </div>
        </div>

        <div aria-hidden className="pointer-events-none select-none overflow-hidden py-6">
          <p className="whitespace-nowrap font-display text-[clamp(4rem,17vw,16rem)] font-bold leading-[0.85] tracking-[-0.06em] text-paper/[0.06]">
            ibistudio<span className="text-red/60">.</span>
          </p>
        </div>

        <div className="flex flex-col gap-6 border-t border-paper/15 pt-8 text-sm text-paper/60 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="size-6" />
            <p>
              © {year} {settings.studioName}. {t("rights")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link className={linkCls} href="/mentions-legales">{t("legal")}</Link>
            <Link className={linkCls} href="/confidentialite">{t("privacy")}</Link>
            <LocaleSwitcher dark />
            <a href="#top" className="inline-flex items-center gap-2 hover:text-paper">
              <ArrowUp className="size-4" aria-hidden /> {t("backToTop")}
            </a>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
