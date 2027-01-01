"use client";

import { useWatch, type Control, type FieldValues, type Path } from "react-hook-form";
import { DESCRIPTION_LENGTH, TITLE_LENGTH } from "@/lib/seo-rules";
import { cn } from "@/lib/utils";

/** How the page may look in Google, with live length checks. The first filled field wins, then the fallback text. */
export function SearchPreview<T extends FieldValues, O>({
  control,
  title,
  description,
  fallback,
  suffix = "",
  path,
}: {
  control: Control<T, unknown, O>;
  title: Path<T>[];
  description: Path<T>[];
  fallback?: { title: string; description: string };
  suffix?: string;
  path: string;
}) {
  const titles = useWatch({ control, name: title }) as unknown[];
  const descriptions = useWatch({ control, name: description }) as unknown[];
  const first = (values: unknown[], other = "") => String(values.find((v) => typeof v === "string" && v.trim()) ?? other).trim();
  const t = first(titles, fallback?.title);
  const shownTitle = t ? t + suffix : "";
  const shownDescription = first(descriptions, fallback?.description);
  return (
    <div className="border border-line bg-mist/40 p-4">
      <p className="text-xs text-muted">Aperçu dans Google</p>
      <p className="mt-2 truncate text-xs text-graphite">{path}</p>
      <p className="mt-0.5 line-clamp-1 text-lg leading-snug text-[#1a0dab]">{shownTitle || "Titre de la page"}</p>
      <p className="mt-0.5 line-clamp-2 text-sm text-graphite">{shownDescription || "Description de la page"}</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
        <Length label="Titre" text={shownTitle} range={TITLE_LENGTH} />
        <Length label="Description" text={shownDescription} range={DESCRIPTION_LENGTH} />
      </div>
    </div>
  );
}

function Length({ label, text, range }: { label: string; text: string; range: { min: number; max: number } }) {
  const n = text.length;
  const verdict = n < range.min ? `trop court (${range.min} min.)` : n > range.max ? `trop long (${range.max} max.)` : "bonne longueur";
  const ok = n >= range.min && n <= range.max;
  return (
    <span className={cn(ok ? "text-[#166534]" : "text-red-text")}>
      {label} : {n} caractères, {verdict}
    </span>
  );
}
