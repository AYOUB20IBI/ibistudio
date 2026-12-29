import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Boxes, FileText, Gauge, LineChart, ShieldCheck, Users, Workflow, Wrench, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ParallaxLayers } from "@/components/animation/effects";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { AuditMock, BookingPhoneMock, CareMock, CodeMock, DashboardMock } from "@/components/mock/mocks";
import { ButtonLink } from "@/components/ui/button";
import type { ServiceItem } from "@/server/data/public/services";

type Services = { services: ServiceItem[] };
const slugOf = (services: ServiceItem[], ...keys: string[]) => keys.map((k) => services.find((s) => s.key === k)?.slug).find(Boolean);

function DemoNote({ children }: { children: string }) {
  return <p className="mt-6 font-mono text-xs text-muted lg:text-right">{children}</p>;
}

/** Business software: CRM, ERP, stock, automation. */
export async function SoftwareSection({ locale, services }: { locale: Locale } & Services) {
  const [t, tc] = await Promise.all([getTranslations({ locale, namespace: "software" }), getTranslations({ locale, namespace: "common" })]);
  const cases: { key: "sales" | "crm" | "stock" | "auto"; icon: LucideIcon; slug?: string }[] = [
    { key: "sales", icon: FileText, slug: slugOf(services, "logiciels-de-gestion") },
    { key: "crm", icon: Users, slug: slugOf(services, "logiciels-de-gestion") },
    { key: "stock", icon: Boxes, slug: slugOf(services, "logiciels-de-gestion") },
    { key: "auto", icon: Workflow, slug: slugOf(services, "api-automatisation", "developpement-sur-mesure") },
  ];
  const software = slugOf(services, "logiciels-de-gestion");
  return (
    <section aria-labelledby="software-title" className="section-pad relative overflow-hidden bg-mist">
      <div className="container-site grid items-center gap-x-12 gap-y-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <Label className="mb-6">{t("label")}</Label>
          <SplitHeading id="software-title" className="text-h2 font-bold lg:text-[clamp(2.1rem,3.45vw,4.2rem)]">
            {t("title1")} <br /><span className="text-red">{t("title2")}</span>
          </SplitHeading>
          <p className="mt-6 max-w-xl text-lead text-muted">{t("intro")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href="/devis">{t("primary")}</ButtonLink>
            {software && <ButtonLink href={{ pathname: "/services/[slug]", params: { slug: software } }} variant="outline">{t("secondary")}</ButtonLink>}
          </div>
          <Reveal as="ul" className="mt-10 grid gap-3 sm:grid-cols-2">
            {cases.map(({ key, icon: Icon, slug }) => {
              const body = (
                <>
                  <span className="flex items-center gap-2.5 font-display text-[1.05rem] font-semibold tracking-[-0.015em]"><Icon aria-hidden className="size-5 text-red" strokeWidth={1.75} />{t(`cases.${key}.title`)}</span>
                  <span className="mt-1 block text-sm text-muted">{t(`cases.${key}.text`)}</span>
                </>
              );
              const cls = "block h-full rounded-[10px] border border-line bg-paper p-4 transition-colors hover:border-ink";
              return <li key={key} data-reveal>{slug ? <Link className={cls} href={{ pathname: "/services/[slug]", params: { slug } }}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
            })}
          </Reveal>
        </div>
        <div>
          <ParallaxLayers className="relative pb-[8%]">
            <div aria-hidden className="dot-grid absolute -right-[4%] -top-[6%] h-[30%] w-[30%]" />
            <DashboardMock locale={locale} />
            <BookingPhoneMock locale={locale} className="!absolute bottom-0 right-[-1%] !w-[25%]" />
          </ParallaxLayers>
          <DemoNote>{tc("demoNote")}</DemoNote>
        </div>
      </div>
    </section>
  );
}

/** SEO, performance, security, maintenance. */
export async function SeoSection({ locale, services }: { locale: Locale } & Services) {
  const [t, tc] = await Promise.all([getTranslations({ locale, namespace: "seo" }), getTranslations({ locale, namespace: "common" })]);
  const items: { key: "seo" | "vitals" | "security" | "care"; icon: LucideIcon }[] = [
    { key: "seo", icon: LineChart }, { key: "vitals", icon: Gauge }, { key: "security", icon: ShieldCheck }, { key: "care", icon: Wrench },
  ];
  const slug = slugOf(services, "seo-performance", "maintenance-securite", "maintenance-seo");
  return (
    <section aria-labelledby="seo-title" className="section-pad overflow-hidden border-t border-line">
      <div className="container-site grid items-center gap-x-12 gap-y-14 lg:grid-cols-2">
        <div>
          <Label className="mb-6">{t("label")}</Label>
          <SplitHeading id="seo-title" className="text-h2 font-bold">
            {t("line1")} <br />{t("line2")} <br /><span className="text-red">{t("line3")}</span>
          </SplitHeading>
          <p className="mt-6 max-w-xl text-lead text-muted">{t("intro")}</p>
          <div className="mt-8">
            {slug ? <ButtonLink href={{ pathname: "/services/[slug]", params: { slug } }}>{t("cta")}</ButtonLink> : <ButtonLink href="/devis">{t("cta")}</ButtonLink>}
          </div>
          <Reveal as="ul" className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {items.map(({ key, icon: Icon }) => (
              <li key={key} data-reveal>
                <Icon aria-hidden className="size-6 text-red" strokeWidth={1.6} />
                <h3 className="mt-3 text-lg tracking-[-0.015em]">{t(`items.${key}.title`)}</h3>
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{t(`items.${key}.text`)}</p>
              </li>
            ))}
          </Reveal>
        </div>
        <div>
          <ParallaxLayers className="relative aspect-[10/10.5]">
            <div aria-hidden className="dot-grid absolute right-0 top-0 h-[34%] w-[34%]" />
            <CodeMock className="!absolute left-[8%] top-0 !w-[56%]" />
            <AuditMock locale={locale} className="!absolute right-0 top-[20%] !w-[74%]" />
            <CareMock locale={locale} className="!absolute bottom-0 left-0 !w-[52%]" />
          </ParallaxLayers>
          <DemoNote>{tc("demoNote")}</DemoNote>
        </div>
      </div>
    </section>
  );
}

const ABOUT = ["custom", "quality", "communication", "performance", "support"] as const;

export async function AboutPoints({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "about" });
  return (
    <Reveal as="ul" className="border-t border-line" stagger={0.05}>
      {ABOUT.map((key, i) => (
        <li key={key} data-reveal className="grid grid-cols-[3rem_1fr] border-b border-line py-4 md:py-5">
          <span className="pt-0.5 font-mono text-sm"><b className="font-medium">0{i + 1}</b> <span className="text-red-text">/</span></span>
          <div>
            <h3 className="text-lg leading-snug tracking-[-0.015em]">{t(`items.${key}.title`)}</h3>
            <p className="mt-1 text-[0.95rem] text-muted">{t(`items.${key}.text`)}</p>
          </div>
        </li>
      ))}
    </Reveal>
  );
}

export async function AboutSection({ locale, visual }: { locale: Locale; visual: ReactNode }) {
  const t = await getTranslations({ locale, namespace: "about" });
  return (
    <section aria-labelledby="about-title" className="border-t border-line">
      <div className="container-site grid lg:grid-cols-2">
        <div className="py-[clamp(4.5rem,3rem+5vw,8.5rem)] lg:border-r lg:border-line lg:pr-[4vw]">
          <Label className="mb-6">{t("label")}</Label>
          <SplitHeading id="about-title" className="text-h2 font-bold">{t("title")}</SplitHeading>
          <p className="mb-10 mt-6 max-w-xl text-lead text-muted">{t("text")}</p>
          <AboutPoints locale={locale} />
          <ButtonLink href="/studio" variant="outline" className="mt-10">{t("cta")}</ButtonLink>
        </div>
        <div className="pb-16 lg:py-[clamp(4.5rem,3rem+5vw,8.5rem)] lg:pl-[4vw]">{visual}</div>
      </div>
    </section>
  );
}
