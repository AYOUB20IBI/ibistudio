"use client";

import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { Label, RedBands } from "@/components/brand/graphics";

export default function NotFound() {
  const t = useTranslations("notFound");
  const nav = useTranslations("nav");
  return (
    <section className="relative grid min-h-[92svh] items-center overflow-hidden bg-ink pt-[var(--header-h)] text-paper">
      <div aria-hidden className="tech-grid absolute inset-0 [--grid-line:rgb(255_255_255/0.05)]" />
      <div aria-hidden className="absolute inset-y-0 left-[38%] w-[90%] max-lg:opacity-40"><RedBands /></div>
      <p aria-hidden className="sliced absolute right-[4vw] top-1/2 -translate-y-1/2 select-none font-display text-[34vw] font-bold leading-none tracking-[-0.07em] max-lg:hidden">404</p>
      <div className="container-site relative py-16">
        <div className="max-w-xl lg:max-w-[34vw]">
          <Label dark className="mb-6 max-lg:!text-paper">{t("label")}</Label>
          <h1 className="text-h2 font-bold">{t("title")}</h1>
          <p className="mt-5 text-lead text-paper/80">{t("text")}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/" variant="light">{t("home")}</ButtonLink>
            <ButtonLink href="/services" variant="outline-light">{nav("allServices")}</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
