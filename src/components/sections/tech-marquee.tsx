import type { IconType } from "react-icons";
import {
  SiAndroid,
  SiFigma,
  SiLaravel,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenjdk,
  SiPhp,
  SiPostgresql,
  SiReact,
  SiShopify,
  SiTypescript,
  SiWoocommerce,
  SiWordpress,
} from "react-icons/si";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

const TECH: { name: string; icon: IconType; color: string }[] = [
  { name: "Next.js", icon: SiNextdotjs, color: "#000000" },
  { name: "React", icon: SiReact, color: "#61DAFB" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { name: "Laravel", icon: SiLaravel, color: "#FF2D20" },
  { name: "PHP", icon: SiPhp, color: "#777BB4" },
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
  { name: "Java", icon: SiOpenjdk, color: "#E76F00" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1" },
  { name: "MySQL", icon: SiMysql, color: "#4479A1" },
  { name: "WordPress", icon: SiWordpress, color: "#21759B" },
  { name: "WooCommerce", icon: SiWoocommerce, color: "#96588A" },
  { name: "Shopify", icon: SiShopify, color: "#7AB55C" },
  { name: "Android", icon: SiAndroid, color: "#34A853" },
  { name: "Figma", icon: SiFigma, color: "#F24E1E" },
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {TECH.map(({ name, icon: Icon, color }) => (
        <li
          key={name}
          className="group flex items-center gap-3 px-7 text-ink/45 transition-colors duration-300 hover:text-ink md:px-10"
          style={{ ["--brand" as string]: color }}
        >
          <Icon className="size-7 transition-colors duration-300 group-hover:text-[var(--brand)] md:size-8" aria-hidden />
          <span className="whitespace-nowrap font-display text-lg font-medium tracking-[-0.02em] md:text-xl">{name}</span>
        </li>
      ))}
    </ul>
  );
}

/** Pure-CSS marquee: pauses on hover/focus, stops for reduced motion. */
export async function TechMarquee({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "tech" });
  return (
    <section aria-labelledby="tech-title" className="border-y border-line bg-paper">
      <div className="container-site flex items-center gap-6 pt-8">
        <span className="font-mono text-[0.8125rem] text-red">02</span>
        <h2 id="tech-title" className="eyebrow">
          {t("label")}
        </h2>
      </div>
      <div className="marquee relative overflow-hidden py-8 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]" tabIndex={0} aria-label={t("srTitle")}>
        <div className="marquee-track flex w-max">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
