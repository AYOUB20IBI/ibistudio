"use client";

import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <section className="container-site grid min-h-[80vh] items-center gap-12 pb-20 pt-[calc(var(--header-h)+4rem)] lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="eyebrow mb-6 !text-red">{t("label")}</p>
        <h1 className="text-h1">{t("title")}</h1>
        <p className="mt-6 max-w-lg text-lead text-muted">{t("text")}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <ButtonLink href="/">{t("home")}</ButtonLink>
          <ButtonLink href="/projets" variant="outline">{t("projects")}</ButtonLink>
        </div>
      </div>
      <div aria-hidden className="relative lg:col-span-5">
        <p className="font-display text-[clamp(8rem,25vw,18rem)] font-bold leading-none tracking-[-0.08em] text-ink">
          4<span className="text-red">0</span>4
        </p>
        <LogoMark className="absolute -top-6 right-0 size-20 rotate-12" />
      </div>
    </section>
  );
}
