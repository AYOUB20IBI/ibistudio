import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Breadcrumbs, PageIntro } from "@/components/ui/page-parts";
import { getSiteSettings } from "@/server/data/public/settings";

export async function LegalPage({ locale, kind }: { locale: Locale; kind: "privacy" | "notice" }) {
  const [t, meta, settings] = await Promise.all([
    getTranslations({ locale, namespace: "legal" }),
    getTranslations({ locale, namespace: "meta" }),
    getSiteSettings(),
  ]);
  const studio = settings.studioName;
  const sections = t.raw(`${kind}.sections`) as { title: string; text: string }[];
  const title = kind === "privacy" ? meta("privacy.title") : meta("legal.title");

  return (
    <div className="container-site pb-24 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <PageIntro number="—" label={title} title={title}>
        <Breadcrumbs locale={locale} items={[{ label: title }]} />
      </PageIntro>
      <div className="mx-auto max-w-3xl py-16 prose-ib">
        {kind === "privacy" && <p>{t("privacy.intro", { studio })}</p>}
        {sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <p>{s.text.replace("{studio}", studio)}</p>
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
