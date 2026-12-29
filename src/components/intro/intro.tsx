import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Curtain } from "./curtain";
import { IntroController } from "./intro-controller";

/**
 * First-visit loading screen of the homepage. The markup is inert and hidden
 * unless the boot script (see root layout) adds `html.intro`.
 */
export async function Intro({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "intro" });
  const site = await getTranslations({ locale, namespace: "site" });
  return (
    <Curtain id="ib-intro" status={`${t("status")} // 01`} loading={t("loading")} location={t("location")} slogan={site("slogan")}>
      <IntroController />
    </Curtain>
  );
}
