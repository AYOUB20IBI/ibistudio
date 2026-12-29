"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const NAMES: Record<Locale, string> = { fr: "Français", en: "English" };

export function LocaleSwitcher({ className, dark = false }: { className?: string; dark?: boolean }) {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function switchTo(locale: Locale) {
    if (locale === current) return;
    startTransition(() => {
      const { locale: _ignored, ...rest } = params as Record<string, string>;
      void _ignored;
      router.replace({ pathname, params: rest } as Parameters<typeof router.replace>[0], { locale, scroll: false });
    });
  }

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn("flex items-center text-[0.95rem]", pending && "opacity-60", className)}
    >
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span aria-hidden className={cn("px-0.5", dark ? "text-paper/30" : "text-ink/25")}>/</span>}
          <button
            type="button"
            lang={l}
            onClick={() => switchTo(l)}
            aria-pressed={l === current}
            aria-label={`${l.toUpperCase()}, ${t("switchTo", { language: NAMES[l] })}`}
            className={cn(
              "min-h-11 min-w-9 px-1.5 uppercase transition-colors",
              l === current ? "font-semibold" : dark ? "text-paper/70 hover:text-paper" : "text-muted hover:text-ink",
            )}
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}
