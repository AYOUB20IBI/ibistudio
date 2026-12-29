import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SplitHeading } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { BriefMock, CodeMock, DeployMock, DesignMock } from "@/components/mock/mocks";
import { ProcessMotion } from "./process-motion";

/** Four steps on a red timeline that draws itself on scroll. Fully readable without JS. */
export async function ProcessSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "process" });
  const steps = [
    { key: "discovery", visual: <BriefMock locale={locale} /> },
    { key: "design", visual: <DesignMock locale={locale} /> },
    { key: "development", visual: <CodeMock /> },
    { key: "delivery", visual: <DeployMock locale={locale} /> },
  ] as const;
  return (
    <section id="methode" aria-labelledby="process-title" className="section-pad border-t border-line">
      <div className="container-site">
        <Label className="mb-6">{t("label")}</Label>
        <SplitHeading id="process-title" className="text-h2 font-bold">
          {t("title1")} <br />{t("title2")}<span className="text-red">.</span>
        </SplitHeading>
        <ProcessMotion className="mt-14 md:mt-20">
          <ol className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ key, visual }, i) => (
              <li key={key} data-step className="flex flex-col">
                <p className="font-display text-[clamp(2.6rem,4vw,4rem)] font-bold leading-none tracking-[-0.04em]">0{i + 1}</p>
                <div aria-hidden className={`relative my-6 h-3 ${i === 3 ? "" : "lg:-mr-8"}`}>
                  <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
                  <span data-rail className={`absolute left-0 top-1/2 -mt-px h-[2px] origin-left bg-red ${i === 3 ? "w-3" : "w-full"}`} />
                  <span data-dot className="absolute left-0 top-0 size-3 rounded-full bg-red" />
                  {i === 3 && <span className="absolute left-6 top-1/2 -translate-y-1/2 bg-paper px-2 font-mono text-xs uppercase text-red-text">{t("live")}</span>}
                </div>
                <h3 className="text-h3 font-bold">{t(`steps.${key}.title`)}</h3>
                <p className="mb-7 mt-2 max-w-xs text-muted">{t(`steps.${key}.text`)}</p>
                <div className="lazy-panel relative mt-auto h-44 overflow-hidden rounded-xl border border-line bg-mist lg:h-[13vw] lg:max-h-60 lg:min-h-40">
                  <div data-step-visual className="absolute inset-x-[7%] top-[11%]">{visual}</div>
                </div>
              </li>
            ))}
          </ol>
        </ProcessMotion>
      </div>
    </section>
  );
}
