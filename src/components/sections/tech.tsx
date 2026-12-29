import type { IconType } from "react-icons";
import {
  SiAndroid, SiDrizzle, SiElementor, SiExpo, SiFigma, SiFlutter, SiLaravel, SiMysql, SiNextdotjs, SiNodedotjs, SiOpenjdk, SiPhp,
  SiPostgresql, SiReact, SiShopify, SiTailwindcss, SiTypescript, SiWoocommerce, SiWordpress,
} from "react-icons/si";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { NoBreak } from "@/components/ui/no-break";

const TECH: [string, IconType][] = [
  ["Next.js", SiNextdotjs], ["React", SiReact], ["TypeScript", SiTypescript], ["Tailwind CSS", SiTailwindcss], ["Node.js", SiNodedotjs],
  ["Laravel", SiLaravel], ["PHP", SiPhp], ["Java", SiOpenjdk], ["Flutter", SiFlutter], ["Android", SiAndroid], ["Expo", SiExpo],
  ["Shopify", SiShopify], ["WooCommerce", SiWoocommerce], ["WordPress", SiWordpress], ["PostgreSQL", SiPostgresql], ["MySQL", SiMysql], ["Figma", SiFigma],
];

const GROUPS: { key: "frontend" | "backend" | "mobile" | "commerce" | "data"; items: [string, IconType][] }[] = [
  { key: "frontend", items: [["Next.js", SiNextdotjs], ["React", SiReact], ["TypeScript", SiTypescript], ["Tailwind CSS", SiTailwindcss]] },
  { key: "backend", items: [["Node.js", SiNodedotjs], ["Laravel", SiLaravel], ["PHP", SiPhp], ["Java", SiOpenjdk]] },
  { key: "mobile", items: [["Flutter", SiFlutter], ["React Native", SiReact], ["Expo", SiExpo], ["Android", SiAndroid]] },
  { key: "commerce", items: [["Shopify", SiShopify], ["WooCommerce", SiWoocommerce], ["WordPress", SiWordpress], ["Elementor", SiElementor]] },
  { key: "data", items: [["PostgreSQL", SiPostgresql], ["MySQL", SiMysql], ["Drizzle ORM", SiDrizzle]] },
];

function MarqueeRow() {
  return (
    <div className="flex shrink-0 items-center">
      {TECH.map(([name, Icon]) => (
        <span key={name} className="flex items-center gap-3 border-r border-line px-8 text-ink/70 md:px-11">
          <Icon className="size-7" />
          <span className="whitespace-nowrap font-display text-xl font-semibold tracking-[-0.02em]">{name}</span>
        </span>
      ))}
    </div>
  );
}

export async function TechSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "tech" });
  return (
    <section aria-labelledby="tech-title" className="section-pad border-t border-line">
      <div className="container-site grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <Label className="mb-6">{t("label")}</Label>
          <SplitHeading id="tech-title" className="text-h2 font-bold">
            {t("title1")} <br className="hidden sm:block" />
            {t("title2").split(" ").slice(0, 1)} <span className="text-red">{t("title2").split(" ").slice(1).join(" ")}</span>
          </SplitHeading>
        </div>
        <p className="text-lead text-muted lg:col-span-4">{t("intro")}</p>
      </div>
      {/* Decorative repeat of the lists below, pauses on hover */}
      <div aria-hidden className="marquee mt-12 overflow-hidden border-y border-line py-7 md:mt-16">
        <div className="marquee-track flex w-max"><MarqueeRow /><MarqueeRow /></div>
      </div>
      <Reveal className="container-site mt-12 md:mt-16">
        <h3 className="sr-only">{t("srTitle")}</h3>
        <div className="grid grid-cols-2 border-l border-t border-line md:grid-cols-3 lg:grid-cols-5">
          {GROUPS.map((g, i) => (
            <div key={g.key} data-reveal className="border-b border-r border-line p-3.5 last:max-md:col-span-2 sm:p-5 md:p-6">
              <p className="font-mono text-sm text-red-text">{String(i + 1).padStart(2, "0")}</p>
              <h4 className="mt-2 text-lg tracking-[-0.015em]"><NoBreak>{t(`groups.${g.key}`)}</NoBreak></h4>
              <ul className="mt-5 space-y-3 font-mono text-[0.8125rem] sm:text-sm">
                {g.items.map(([name, Icon]) => (
                  <li key={name} className="flex items-center gap-2 sm:gap-3"><Icon aria-hidden className="size-4 shrink-0 text-muted" />{name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
