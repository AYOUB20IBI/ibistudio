import { getTranslations } from "next-intl/server";
import { Mail, Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import type { Locale } from "@/i18n/routing";
import { ProjectForm } from "@/components/forms/project-form";
import { SplitHeading } from "@/components/animation/reveal";
import { Cross, Label } from "@/components/brand/graphics";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/validation/settings";
import type { ServiceItem } from "@/server/data/public/services";
import { whatsappLink } from "@/lib/utils";
import { ContactMotion } from "./contact-motion";

/** Diagonal seam between the white and black halves (desktop) or the two stacked parts (small screens). */
function Seam() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full max-lg:hidden">
      <polygon points="42,0 100,0 100,100 66,100" fill="#080808" />
      <g data-seam>
        <polygon points="31,0 42,0 66,100 55,100" fill="#F50008" />
        <polygon points="31,0 38,0 42.1,17 34.1,17" fill="#F50008" />
        <polygon points="42,0 43.4,0 67.4,100 66,100" fill="#C40006" />
        <polygon points="43.4,0 45.6,0 69.6,100 67.4,100" fill="#F50008" />
        <polygon points="47,0 47.7,0 71.7,100 71,100" fill="#F50008" />
      </g>
    </svg>
  );
}

const STEPS = ["discovery", "design", "development", "delivery"] as const;

/** Red and black conversion section. With `services` it includes the short project form. */
export async function ContactSection({ locale, settings, services }: { locale: Locale; settings: SiteSettings; services?: ServiceItem[] }) {
  const [t, tp] = await Promise.all([getTranslations({ locale, namespace: "cta" }), getTranslations({ locale, namespace: "process" })]);
  const wa = whatsappLink(settings.whatsapp, t("whatsappText"));
  const form = Boolean(services?.length);
  return (
    <section aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line bg-paper">
      <ContactMotion className={form ? "relative lg:min-h-[52rem]" : "relative lg:min-h-[34rem]"}>
        <Seam />
        <Cross className="left-[5vw] top-8 text-ink/50 max-lg:hidden" />
        <Cross className="left-[95vw] top-8 text-paper/50 max-lg:hidden" />
        <div className="container-site relative grid lg:min-h-[inherit] lg:grid-cols-2">
          <div className={form ? "flex flex-col justify-center py-20 lg:max-w-[30vw] lg:py-24" : "flex flex-col justify-center py-20 lg:max-w-[30vw]"}>
            <Label className="mb-6">{t("label")}</Label>
            <SplitHeading id="contact-title" className="text-[clamp(2.3rem,1.3rem+3.1vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.042em]">
              {t("line1")} <span className="text-red">{t("line2")}</span>
            </SplitHeading>
            <p className="mt-6 max-w-md text-lead text-muted">{t("text")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/devis">{t("quote")}</ButtonLink>
              {wa ? (
                <ButtonAnchor href={wa} target="_blank" rel="noopener noreferrer" variant="outline" arrow={false}>
                  <span className="inline-flex items-center gap-2"><SiWhatsapp aria-hidden className="size-4" />{t("whatsapp")}</span>
                </ButtonAnchor>
              ) : (
                <ButtonLink href="/contact" variant="outline">{t("contact")}</ButtonLink>
              )}
            </div>
            {(settings.email || settings.phone) && (
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.95rem] text-muted">
                {settings.email && <li><a className="inline-flex min-h-9 items-center gap-2 hover:text-ink" href={`mailto:${settings.email}`}><Mail aria-hidden className="size-4" />{settings.email}</a></li>}
                {settings.phone && <li><a className="inline-flex min-h-9 items-center gap-2 hover:text-ink" href={`tel:${settings.phone.replace(/\s+/g, "")}`}><Phone aria-hidden className="size-4" />{settings.phone}</a></li>}
              </ul>
            )}
          </div>
          {form && (
            <div className="relative flex items-center max-lg:-mx-[clamp(1.25rem,5vw,7rem)] max-lg:bg-ink max-lg:px-[clamp(1.25rem,5vw,7rem)] max-lg:pb-16 max-lg:pt-28 lg:justify-end lg:py-16">
              <svg aria-hidden viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-24 w-full lg:hidden">
                <polygon points="0,0 100,0 100,8" fill="#fff" />
                <polygon points="0,0 100,8 100,22 0,12" fill="#F50008" />
                <polygon points="0,14 100,24 100,26 0,16" fill="#C40006" />
              </svg>
              <ProjectForm services={services!.map(({ id, title }) => ({ id, title }))} />
            </div>
          )}
          {!form && (
            <ol className="ml-auto hidden w-[27vw] max-w-md content-center lg:grid">
              {STEPS.map((key, i) => (
                <li key={key} className="flex items-baseline gap-5 border-b border-paper/20 py-4 text-paper last:border-b-0">
                  <span className="font-mono text-sm text-red">0{i + 1}</span>
                  <span className="font-display text-xl font-semibold tracking-[-0.02em]">{tp(`steps.${key}.title`)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </ContactMotion>
    </section>
  );
}
