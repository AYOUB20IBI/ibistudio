"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { isWeakAlt } from "@/lib/seo-rules";
import { saveImageAlts } from "@/server/actions/admin/seo";
import type { SeoImage } from "@/server/data/admin/seo";
import { MediaThumb } from "../media";
import { AButton, ACheckbox, AField, AInput, EmptyState } from "../ui";

type Texts = { altFr: string; altEn: string };
const keyOf = (i: SeoImage) => `${i.kind}-${i.id}`;
const weak = (t: Texts) => isWeakAlt(t.altFr) || isWeakAlt(t.altEn);

export function ImageAlts({ images }: { images: SeoImage[] }) {
  const router = useRouter();
  const [edits, setEdits] = useState<Record<string, Texts>>({});
  const [onlyWeak, setOnlyWeak] = useState(() => images.some(weak));
  const [pending, start] = useTransition();
  const weakCount = useMemo(() => images.filter(weak).length, [images]);
  // Filtered on the saved texts, so a row does not vanish while it is being typed.
  const shown = onlyWeak ? images.filter(weak) : images;
  const changed = images.filter((i) => {
    const e = edits[keyOf(i)];
    return e && (e.altFr.trim() !== i.altFr || e.altEn.trim() !== i.altEn);
  });
  const edit = (i: SeoImage, part: Partial<Texts>) =>
    setEdits((cur) => ({ ...cur, [keyOf(i)]: { ...(cur[keyOf(i)] ?? { altFr: i.altFr, altEn: i.altEn }), ...part } }));

  const save = () =>
    start(async () => {
      const res = await saveImageAlts(changed.map((i) => ({ kind: i.kind, id: i.id, ...edits[keyOf(i)] })));
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
      setEdits({});
      router.refresh();
    });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm">
          <strong>{images.length - weakCount}</strong> image(s) bien décrite(s) sur <strong>{images.length}</strong>.
        </p>
        <ACheckbox label="Afficher seulement les textes manquants ou vagues" checked={onlyWeak} onChange={(e) => setOnlyWeak(e.target.checked)} />
      </div>
      {shown.length ? (
        <ul className="space-y-3">
          {shown.map((i) => {
            const t = edits[keyOf(i)] ?? { altFr: i.altFr, altEn: i.altEn };
            const id = keyOf(i);
            return (
              <li key={id} className="grid gap-4 border border-line bg-paper p-4 sm:grid-cols-[9rem_1fr]">
                <MediaThumb item={{ url: i.url, kind: "image", altFr: i.altFr }} className="aspect-[4/3]" />
                <div className="grid content-start gap-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium">
                      {i.owner} <span className="font-normal text-muted">· {i.place}</span>
                    </p>
                    {weak(t) && (
                      <button
                        type="button"
                        className="min-h-9 text-sm text-red-text underline underline-offset-4 hover:text-ink"
                        onClick={() => edit(i, { ...(isWeakAlt(t.altFr) ? { altFr: i.suggestion.fr } : {}), ...(isWeakAlt(t.altEn) ? { altEn: i.suggestion.en } : {}) })}
                      >
                        Proposer un début de texte
                      </button>
                    )}
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <AField label="Texte alternatif (FR)" htmlFor={`${id}-fr`}>
                      <AInput id={`${id}-fr`} value={t.altFr} maxLength={255} onChange={(e) => edit(i, { altFr: e.target.value })} />
                    </AField>
                    <AField label="Texte alternatif (EN)" htmlFor={`${id}-en`}>
                      <AInput id={`${id}-en`} value={t.altEn} maxLength={255} onChange={(e) => edit(i, { altEn: e.target.value })} />
                    </AField>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="Toutes les images sont décrites" text="Décochez le filtre pour relire ou modifier les textes." />
      )}
      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-end gap-4 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <span className="text-sm text-muted">{changed.length} modification(s)</span>
        <AButton tone="primary" loading={pending} disabled={!changed.length} onClick={save}>
          <Save className="size-4" aria-hidden /> Enregistrer
        </AButton>
      </div>
    </div>
  );
}
