import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs, PageIntro, PAGE_TOP } from "@/components/ui/page-parts";
import { hasTracking } from "@/lib/validation/settings";
import { getSiteSettings } from "@/server/data/public/settings";

export async function LegalPage({ locale, kind }: { locale: Locale; kind: "privacy" | "notice" }) {
  const [t, meta, tf, settings] = await Promise.all([
    getTranslations({ locale, namespace: "legal" }),
    getTranslations({ locale, namespace: "meta" }),
    getTranslations({ locale, namespace: "footer" }),
    getSiteSettings(),
  ]);
  const studio = settings.studioName;
  const sections = t.raw(`${kind}.sections`) as { title: string; text: string }[];
  const title = kind === "privacy" ? meta("privacy.title") : meta("legal.title");

  return (
    <div className={`container-site pb-24 ${PAGE_TOP}`}>
      <PageIntro label={tf("legal")} title={title}>
        <Breadcrumbs locale={locale} items={[{ label: title }]} />
      </PageIntro>
      <div className="prose-ib max-w-3xl py-12 md:py-16 lg:ml-[33.333%]">
        {kind === "privacy" && <p>{t("privacy.intro", { studio })}</p>}
        {sections.map((s, i) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <p>{s.title === "Cookies" && hasTracking(settings) ? t("privacy.cookiesTracking") : s.text.replace("{studio}", studio)}</p>
            {kind === "notice" && i === 0 && settings.business.legalName && <p>{settings.business.legalName}</p>}
          </section>
        ))}
        {kind === "privacy" ? (
          <p>
            {settings.email ? (
              t.rich("privacy.contact", { email: settings.email, link: (c) => <a href={`mailto:${settings.email}`}>{c}</a> })
            ) : (
              t("privacy.contactFallback")
            )}
          </p>
        ) : (
          settings.email && (
            <p>
              {t.rich("notice.contact", { email: settings.email, link: (c) => <a href={`mailto:${settings.email}`}>{c}</a> })}
            </p>
          )
        )}
      </div>
    </div>
  );
}
