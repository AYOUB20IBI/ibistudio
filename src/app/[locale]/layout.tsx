import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Toaster } from "sonner";
import { routing, type Locale } from "@/i18n/routing";
import { fontVariables } from "@/lib/fonts";
import { siteUrl } from "@/config/site";
import { Header } from "@/components/layout/header";
import { WhatsappButton } from "@/components/layout/whatsapp-button";
import { GoogleTag } from "@/components/tracking/google-tag";
import { RouteCurtain } from "@/components/layout/route-curtain";
import { Footer } from "@/components/layout/footer";
import { ScrollTriggerRefresher } from "@/components/animation/effects";
import { hasTracking } from "@/lib/validation/settings";
import { getSiteSettings } from "@/server/data/public/settings";
import { listServices } from "@/server/data/public/services";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: settings.seo.title[l], template: `%s — ${settings.studioName}` },
    description: settings.seo.description[l],
    applicationName: settings.studioName,
    icons: settings.favicon ? { icon: settings.favicon } : undefined,
    formatDetection: { telephone: false },
    verification: {
      ...(settings.seo.verification.google ? { google: settings.seo.verification.google } : {}),
      ...(settings.seo.verification.bing ? { other: { "msvalidate.01": settings.seo.verification.bing } } : {}),
    },
  };
}

/**
 * Runs before first paint. Shows the intro on the homepage once per browser
 * session, and never when motion is reduced. Watchdog: the overlay is removed
 * at once if a script fails to load, after 2.5 s if the animation has not
 * started, and after 6 s whatever happens.
 */
const BOOT_SCRIPT = `(function(){var d=document.documentElement,off=function(){d.classList.remove('intro','intro-open')};try{
if(!/^\\/(fr|en)?\\/?$/.test(location.pathname)||location.hash||sessionStorage.getItem('ib-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
sessionStorage.setItem('ib-intro','1');d.classList.add('intro');
addEventListener('error',function(e){if((e.target&&e.target.tagName==='SCRIPT')||!('introStarted' in d.dataset))off()},true);
setTimeout(function(){if(!('introStarted' in d.dataset))off()},2500);setTimeout(off,6000);
}catch(e){off()}})();`;

/** Only what client components read: the long page copy stays on the server. */
const CLIENT_NAMESPACES = [
  "nav",
  "common",
  "cta",
  "quoteForm",
  "timelines",
  "contactMethods",
  "contactForm",
  "formErrors",
  "validation",
  "notFound",
] as const;

export default async function LocaleLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [messages, settings, services] = await Promise.all([getMessages({ locale }), getSiteSettings(), listServices(locale)]);
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]));
  const plausible = settings.analytics.plausibleDomain;

  return (
    <html lang={locale} className={fontVariables} id="top" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        {plausible && (
          <script defer data-domain={plausible} src="https://plausible.io/js/script.js" />
        )}
      </head>
      <body className="min-h-dvh">
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <ScrollTriggerRefresher />
          <Header pricing={settings.pricing.enabled} services={services.map(({ id, slug, title, icon, shortDescription }) => ({ id, slug, title, icon, shortDescription }))} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} />
          <WhatsappButton number={settings.whatsapp} label={messages.cta.whatsapp} text={messages.cta.whatsappText} />
          {hasTracking(settings) && (
            <GoogleTag
              tags={[settings.ads.analyticsId, settings.ads.adsId].filter(Boolean)}
              conversions={{ lead: settings.ads.leadLabel, whatsapp: settings.ads.whatsappLabel, call: settings.ads.callLabel }}
              texts={messages.consent}
            />
          )}
          <RouteCurtain status="Transition // 02" loading={messages.intro.loading} location={messages.intro.location} slogan={messages.site.slogan} />
          <Toaster position="bottom-right" toastOptions={{ className: "!rounded-[10px] !font-sans" }} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
