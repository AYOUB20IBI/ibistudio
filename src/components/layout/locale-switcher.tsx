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
      className={cn("flex items-center font-mono text-xs uppercase tracking-[0.12em]", pending && "opacity-60", className)}
    >
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span aria-hidden className={cn("px-1.5", dark ? "text-paper/30" : "text-ink/25")}>/</span>}
          <button
            type="button"
            lang={l}
            onClick={() => switchTo(l)}
            aria-pressed={l === current}
            aria-label={t("switchTo", { language: NAMES[l] })}
            className={cn(
              "min-h-11 min-w-8 px-1 transition-colors",
              l === current ? "text-red" : dark ? "text-paper/70 hover:text-paper" : "text-ink/60 hover:text-ink",
            )}
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}
