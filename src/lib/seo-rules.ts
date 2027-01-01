/** Lengths that search results usually show in full. Shared by the SEO score and the previews. */
export const TITLE_LENGTH = { min: 30, max: 65 } as const;
export const DESCRIPTION_LENGTH = { min: 70, max: 160 } as const;

/** "%s — IBISTUDIO": the site name added after every page title except the homepage's. */
export const titleSuffix = (studioName: string) => ` — ${studioName}`;

export const within = (text: string, { min, max }: { min: number; max: number }) => text.length >= min && text.length <= max;

export const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Empty, or a numbered, file-name or one-word text that describes nothing. */
export function isWeakAlt(alt: string | null | undefined): boolean {
  const text = (alt ?? "").trim();
  return text.length < 8 || /(visuel|visual|image|photo|capture|screenshot)\s*\d+\s*$/i.test(text) || /\.(jpe?g|png|webp|avif|gif|svg)$/i.test(text);
}
