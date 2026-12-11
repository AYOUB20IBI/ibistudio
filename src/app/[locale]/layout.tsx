import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Toaster } from "sonner";
import { routing, type Locale } from "@/i18n/routing";
import { fontVariables } from "@/lib/fonts";
import { siteUrl } from "@/config/site";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ScrollProgress, ScrollTriggerRefresher } from "@/components/animation/effects";
import { getSiteSettings } from "@/server/data/public/settings";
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
  };
}

// Marks JS as available before paint (lets the hero pre-hide), and reveals
// everything anyway if animations have not started after 2.5s.
const BOOT_SCRIPT =
  "document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.add('reveal-fallback')},2500);";

export default async function LocaleLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages({ locale });
  const settings = await getSiteSettings();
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
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ScrollProgress />
          <ScrollTriggerRefresher />
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} />
          <Toaster position="bottom-right" toastOptions={{ className: "!rounded-none !font-sans" }} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
