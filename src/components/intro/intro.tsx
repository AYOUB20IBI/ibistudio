import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Logo } from "@/components/brand/logo";
import { Cross, DraftArrow, RedBands, Wordmark } from "@/components/brand/graphics";
import { IntroController } from "./intro-controller";

/**
 * First-visit loading screen of the homepage. The markup is inert and hidden
 * unless the boot script (see root layout) adds `html.intro`.
 *
 * --l / --r are the left and right edges of the opening, in % of the width.
 * While both sit under the red bands the screen is fully black.
 */
const SLOPE = 9;
const LEFT = `polygon(0 0, calc(var(--l) * 1% + ${SLOPE}%) 0, calc(var(--l) * 1% - ${SLOPE}%) 100%, 0 100%)`;
const RIGHT = `polygon(calc(var(--r) * 1% + ${SLOPE}%) 0, 100% 0, 100% 100%, calc(var(--r) * 1% - ${SLOPE}%) 100%)`;
const OPENING = `polygon(calc(var(--l) * 1% + ${SLOPE}%) 0, calc(var(--r) * 1% + ${SLOPE}%) 0, calc(var(--r) * 1% - ${SLOPE}%) 100%, calc(var(--l) * 1% - ${SLOPE}%) 100%)`;

const WORD_POS = "absolute left-[5vw] top-1/2 -translate-y-1/2 text-[17.4vw] md:left-[19.5vw] md:text-[14.9vw]";

export async function Intro({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "intro" });
  const site = await getTranslations({ locale, namespace: "site" });
  const mono = "font-mono text-[0.6875rem] uppercase tracking-[0.06em] md:text-xs";

  const panel = (side: "l" | "r") => (
    <div className="absolute inset-0 bg-ink text-paper" style={{ clipPath: side === "l" ? LEFT : RIGHT }}>
      <div className="tech-grid absolute inset-0 [--grid-line:rgb(255_255_255/0.07)]" />
      <Cross className="left-[17.5vw] top-[12.5vw] text-paper/30" />
      <Cross className="left-[30vw] top-[25vw] text-paper/30" />
      <Cross className="left-[80vw] top-[12.5vw] text-paper/30" />
      <div className="absolute right-[5vw] top-[11vh] hidden h-[13vh] w-[33vw] grid-cols-3 gap-3 md:grid">
        <span className="border border-paper/20" />
        <span className="border border-paper/20" />
        <span className="h-[190%] border border-paper/20" />
      </div>
      <Wordmark letterAttr className={WORD_POS} />
    </div>
  );

  return (
    <div
      id="ib-intro"
      className="ib-intro fixed inset-0 z-[90] overflow-hidden"
      style={{ ["--l" as string]: 48, ["--r" as string]: 48 }}
      aria-hidden
    >
      {panel("l")}
      {panel("r")}
      <div data-intro-after className="absolute inset-0 text-ink" style={{ clipPath: OPENING }}>
        <Wordmark className={WORD_POS} />
      </div>

      <div data-intro-bands className="absolute inset-0">
        <RedBands />
      </div>
      <div data-intro-edge className="absolute inset-0 opacity-0">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <polygon points="57,0 61,0 43,100 39,100" fill="#F50008" />
          <polygon points="62.5,0 63.5,0 45.5,100 44.5,100" fill="#C40006" />
        </svg>
      </div>
      {/* The word stays readable where the bands cross it */}
      <div data-intro-word className="absolute inset-0 text-paper">
        <Wordmark letterAttr className={WORD_POS} />
      </div>

      <div data-intro-ui className="absolute inset-0 text-paper">
        <div className="container-site flex items-center gap-4 pt-6 md:gap-6">
          <Logo variant="dark" />
          <span className="h-8 w-px bg-paper/25" />
          <span className={mono}>{t("status")} {"// 01"}</span>
        </div>
        <DraftArrow className="absolute left-[7vw] top-1/2 hidden text-paper/50 md:block" />
        <div className={`absolute right-[5vw] top-[calc(50%+9.5vw)] flex gap-8 text-paper/60 ${mono}`}>
          <span>{t("loading")}</span>
          <span className="hidden sm:block">{t("location")}</span>
        </div>
        <div className="absolute inset-x-[5vw] bottom-[5.5vh]">
          <div className="flex items-end justify-between gap-6">
            <span className={mono}>{site("slogan")}</span>
            <span data-intro-count className="font-mono text-[clamp(3.5rem,8vw,8.5rem)] font-medium leading-none tracking-[-0.05em]">
              000%
            </span>
          </div>
          <div className="mt-4 h-[3px] bg-paper/15">
            <div data-intro-bar className="h-full origin-left scale-x-0 bg-red" />
          </div>
        </div>
      </div>
      <IntroController />
    </div>
  );
}
