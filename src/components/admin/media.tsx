"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Copy, FileText, ImagePlus, Link2, Search, Upload, Video, X } from "lucide-react";
import { addExternalMedia, deleteMedia, pickMedia, registerMedia, updateMediaAlt } from "@/server/actions/admin/media";
import type { MediaItem } from "@/server/data/admin/queries";
import { cn } from "@/lib/utils";
import { AButton, AField, AInput, ConfirmAction, abtn } from "./ui";

type Kind = "image" | "video" | "document";

const ACCEPT: Record<Kind, string> = {
  image: "image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml",
  video: "video/mp4,video/webm,video/quicktime",
  document: "application/pdf",
};

function kindOf(file: File): Kind | null {
  if (file.type === "application/pdf") return "document";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("image/")) return "image";
  return null;
}

function isCloudinary(url: string) {
  return url.includes("res.cloudinary.com");
}

export function MediaThumb({ item, className }: { item: Pick<MediaItem, "url" | "kind" | "altFr">; className?: string }) {
  return (
    <span className={cn("relative block overflow-hidden bg-mist", className)}>
      {item.kind === "image" ? (
        <Image src={item.url} alt={item.altFr ?? ""} fill sizes="200px" className="object-cover" unoptimized={!isCloudinary(item.url)} />
      ) : (
        <span className="flex size-full items-center justify-center text-muted">
          {item.kind === "video" ? <Video className="size-6" /> : <FileText className="size-6" />}
        </span>
      )}
    </span>
  );
}

/* ───────────── Uploader (signed direct upload with progress) ───────────── */

type Progress = { name: string; pct: number; error?: string };

export function MediaUploader({ onUploaded, multiple = true }: { onUploaded?: (items: MediaItem[]) => void; multiple?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [busy, setBusy] = useState(false);

  async function uploadOne(file: File, idx: number): Promise<MediaItem | null> {
    const set = (p: Partial<Progress>) => setProgress((cur) => cur.map((x, i) => (i === idx ? { ...x, ...p } : x)));
    const kind = kindOf(file);
    if (!kind) {
      set({ error: "Type de fichier non pris en charge." });
      return null;
    }
    const signRes = await fetch("/api/admin/media/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind }),
    });
    const sign = await signRes.json().catch(() => ({}));
    if (!signRes.ok) {
      set({ error: sign.error ?? "Signature refusée." });
      return null;
    }
    if (file.size > sign.maxBytes) {
      set({ error: `Fichier trop volumineux (max ${Math.round(sign.maxBytes / 1024 / 1024)} Mo).` });
      return null;
    }
    const form = new FormData();
    form.append("file", file);
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("signature", sign.signature);
    form.append("folder", sign.folder);
    form.append("allowed_formats", sign.allowed_formats);

    const uploaded = await new Promise<{ public_id: string } | null>((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `https://api.cloudinary.com/v1_1/${sign.cloudName}/${sign.resourceType}/upload`);
      xhr.upload.onprogress = (e) => e.lengthComputable && set({ pct: Math.round((e.loaded / e.total) * 100) });
      xhr.onload = () => {
        try {
          const body = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) resolve(body);
          else {
            set({ error: body?.error?.message ?? "Envoi refusé par Cloudinary." });
            resolve(null);
          }
        } catch {
          set({ error: "Réponse invalide." });
          resolve(null);
        }
      };
      xhr.onerror = () => {
        set({ error: "Erreur réseau." });
        resolve(null);
      };
      xhr.send(form);
    });
    if (!uploaded) return null;
    const res = await registerMedia({ publicId: uploaded.public_id, kind, originalFilename: file.name });
    if (!res.ok) {
      set({ error: res.error });
      return null;
    }
    set({ pct: 100 });
    return res.data ?? null;
  }

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 20);
    setProgress(list.map((f) => ({ name: f.name, pct: 0 })));
    setBusy(true);
    const done: MediaItem[] = [];
    for (const [i, f] of list.entries()) {
      const item = await uploadOne(f, i);
      if (item) done.push(item);
    }
    setBusy(false);
    if (done.length) {
      toast.success(`${done.length} fichier(s) ajouté(s).`);
      onUploaded?.(done);
    }
    if (input.current) input.current.value = "";
  }

  return (
    <div>
      <label
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-ink/30 bg-mist/50 px-6 py-8 text-center transition-colors hover:border-ink",
          busy && "pointer-events-none opacity-60",
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handle(e.dataTransfer.files);
        }}
      >
        <Upload className="size-6 text-red" aria-hidden />
        <span className="text-sm font-medium">Glissez des fichiers ou cliquez pour importer</span>
        <span className="text-xs text-muted">Images (10 Mo), vidéos (100 Mo), PDF (20 Mo). SVG affichés uniquement en &lt;img&gt;.</span>
        <input
          ref={input}
          type="file"
          className="sr-only"
          multiple={multiple}
          accept={[ACCEPT.image, ACCEPT.video, ACCEPT.document].join(",")}
          onChange={(e) => void handle(e.target.files)}
        />
      </label>
      {progress.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {progress.map((p, i) => (
            <li key={i} className="text-xs">
              <div className="flex justify-between gap-2">
                <span className="truncate">{p.name}</span>
                <span className={p.error ? "text-red" : "text-muted"}>{p.error ?? `${p.pct}%`}</span>
              </div>
              {!p.error && (
                <div className="mt-1 h-1 bg-line">
                  <div className="h-full bg-red transition-[width]" style={{ width: `${p.pct}%` }} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────────── External URL ───────────── */

export function ExternalMediaForm({ onAdded }: { onAdded?: (item: MediaItem) => void }) {
  const [url, setUrl] = useState("");
  const [pending, start] = useTransition();
  const add = () =>
    start(async () => {
      const res = await addExternalMedia({ url, altFr: "", altEn: "" });
      if (res.ok && res.data) {
        toast.success(res.message);
        setUrl("");
        onAdded?.(res.data);
      } else if (!res.ok) toast.error(res.error);
    });
  // Not a <form>: the picker opens inside the content forms, and forms cannot be nested.
  return (
    <div className="flex flex-wrap items-end gap-2">
      <AField label="Image externe (URL https)" htmlFor="ext-url" className="min-w-64 flex-1">
        <AInput id="ext-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          if (url && !pending) add();
        }} />
      </AField>
      <AButton tone="outline" loading={pending} disabled={!url} onClick={add}>
        <Link2 className="size-4" aria-hidden /> Ajouter
      </AButton>
    </div>
  );
}

/* ───────────── Picker dialog ───────────── */

export function MediaPicker({
  open,
  onClose,
  onSelect,
  multiple = false,
  kind = "image",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (items: MediaItem[]) => void;
  multiple?: boolean;
  kind?: Kind;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<MediaItem[]>([]);
  const [selected, setSelected] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const request = useRef(0);

  const load = useCallback(
    async (term: string) => {
      const id = ++request.current; // ignore stale responses (request cancellation)
      setLoading(true);
      const res = await pickMedia({ q: term || undefined, kind });
      if (id !== request.current) return;
      setLoading(false);
      if (res.ok && res.data) setRows(res.data.rows);
      else if (!res.ok) toast.error(res.error);
    },
    [kind],
  );

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      void load("");
    } else if (!open && d.open) d.close();
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => void load(q), 300);
    return () => clearTimeout(t);
  }, [q, open, load]);

  const toggle = (m: MediaItem) =>
    setSelected((cur) => (cur.some((x) => x.id === m.id) ? cur.filter((x) => x.id !== m.id) : multiple ? [...cur, m] : [m]));

  return (
    <dialog ref={dialog} onClose={onClose} className="m-auto h-[min(90vh,52rem)] w-[min(96vw,64rem)] border border-line p-0 backdrop:bg-ink/60">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="font-display font-semibold">Médiathèque</h2>
          <button type="button" onClick={onClose} className="inline-flex size-9 items-center justify-center hover:bg-mist" aria-label="Fermer">
            <X className="size-5" />
          </button>
        </header>
        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[1fr_18rem]">
          <div>
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <AInput type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="pl-9" aria-label="Rechercher un média" />
            </div>
            {loading && !rows.length ? (
              <p className="text-sm text-muted">Chargement…</p>
            ) : rows.length ? (
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {rows.map((m) => {
                  const on = selected.some((x) => x.id === m.id);
                  return (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => toggle(m)}
                        aria-pressed={on}
                        className={cn("relative block w-full border-2", on ? "border-red" : "border-transparent hover:border-line")}
                      >
                        <MediaThumb item={m} className="aspect-square" />
                        {on && (
                          <span className="absolute right-1 top-1 inline-flex size-6 items-center justify-center bg-red text-paper">
                            <Check className="size-4" />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted">Aucun média. Importez un fichier.</p>
            )}
          </div>
          <div className="space-y-5">
            <MediaUploader onUploaded={(items) => {
              setRows((cur) => [...items, ...cur]);
              setSelected((cur) => (multiple ? [...cur, ...items] : items.slice(0, 1)));
            }} />
            <ExternalMediaForm onAdded={(item) => {
              setRows((cur) => [item, ...cur]);
              setSelected((cur) => (multiple ? [...cur, item] : [item]));
            }} />
          </div>
        </div>
        <footer className="flex items-center justify-between border-t border-line px-5 py-3">
          <p className="text-sm text-muted">{selected.length} sélectionné(s)</p>
          <div className="flex gap-2">
            <AButton tone="outline" onClick={onClose}>Annuler</AButton>
            <AButton
              tone="primary"
              disabled={!selected.length}
              onClick={() => {
                onSelect(selected);
                setSelected([]);
                onClose();
              }}
            >
              Utiliser
            </AButton>
          </div>
        </footer>
      </div>
    </dialog>
  );
}

/* ───────────── Single image field ───────────── */

export function ImageField({ label, value, onChange, hint }: { label: string; value: string; onChange: (url: string) => void; hint?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <AField label={label} hint={hint}>
      <div className="flex items-start gap-3">
        <span className="relative size-24 shrink-0 overflow-hidden border border-line bg-mist">
          {value ? (
            <Image src={value} alt="" fill sizes="96px" className="object-cover" unoptimized={!isCloudinary(value)} />
          ) : (
            <span className="flex size-full items-center justify-center text-muted">
              <ImagePlus className="size-6" aria-hidden />
            </span>
          )}
        </span>
        <div className="flex flex-1 flex-col gap-2">
          <AInput value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://res.cloudinary.com/…" aria-label={`${label} (URL)`} />
          <div className="flex gap-2">
            <AButton tone="outline" onClick={() => setOpen(true)}>Choisir</AButton>
            {value && <AButton tone="ghost" onClick={() => onChange("")}>Retirer</AButton>}
          </div>
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={(items) => items[0] && onChange(items[0].url)} />
    </AField>
  );
}

/* ───────────── Library page ───────────── */

export function MediaLibrary({ rows }: { rows: MediaItem[] }) {
  const router = useRouter();
  const [active, setActive] = useState<MediaItem | null>(null);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <MediaUploader onUploaded={() => router.refresh()} />
          <div className="border border-line p-4">
            <ExternalMediaForm onAdded={() => router.refresh()} />
          </div>
        </div>
        {rows.length ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
            {rows.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => setActive(m)}
                  className={cn("block w-full border-2 text-left", active?.id === m.id ? "border-red" : "border-transparent hover:border-line")}
                >
                  <MediaThumb item={m} className="aspect-square" />
                  <span className="mt-1 block truncate px-1 text-xs text-muted">{m.originalFilename ?? m.url.split("/").pop()}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-line p-10 text-center text-sm text-muted">Aucun média pour ces critères.</p>
        )}
      </div>
      <aside>{active ? <MediaDetails key={active.id} item={active} onDeleted={() => setActive(null)} /> : <p className="border border-line p-5 text-sm text-muted">Sélectionnez un fichier pour voir ses détails.</p>}</aside>
    </div>
  );
}

function MediaDetails({ item, onDeleted }: { item: MediaItem; onDeleted: () => void }) {
  const [altFr, setAltFr] = useState(item.altFr ?? "");
  const [altEn, setAltEn] = useState(item.altEn ?? "");
  const [pending, start] = useTransition();
  return (
    <div className="sticky top-6 space-y-4 border border-line p-5">
      <MediaThumb item={item} className="aspect-video" />
      <dl className="grid grid-cols-2 gap-1 text-xs">
        <dt className="text-muted">Type</dt><dd>{item.kind} {item.format && `· ${item.format}`}</dd>
        {item.width && <><dt className="text-muted">Dimensions</dt><dd>{item.width}×{item.height}</dd></>}
        {item.bytes && <><dt className="text-muted">Taille</dt><dd>{(item.bytes / 1024).toFixed(0)} Ko</dd></>}
        <dt className="text-muted">Source</dt><dd>{item.source}</dd>
      </dl>
      <button
        type="button"
        className={abtn("outline", "w-full")}
        onClick={() => navigator.clipboard.writeText(item.url).then(() => toast.success("URL copiée."))}
      >
        <Copy className="size-4" aria-hidden /> Copier l’URL
      </button>
      <AField label="Texte alternatif (FR)" htmlFor="alt-fr">
        <AInput id="alt-fr" value={altFr} onChange={(e) => setAltFr(e.target.value)} maxLength={255} />
      </AField>
      <AField label="Alt text (EN)" htmlFor="alt-en">
        <AInput id="alt-en" value={altEn} onChange={(e) => setAltEn(e.target.value)} maxLength={255} />
      </AField>
      <div className="flex justify-between gap-2">
        <AButton
          tone="dark"
          loading={pending}
          onClick={() =>
            start(async () => {
              const res = await updateMediaAlt(item.id, { altFr, altEn });
              if (res.ok) toast.success(res.message);
              else toast.error(res.error);
            })
          }
        >
          Enregistrer
        </AButton>
        <ConfirmAction
          action={async () => {
            const res = await deleteMedia(item.id);
            if (res.ok) onDeleted();
            return res;
          }}
          description="Le fichier sera supprimé de Cloudinary. La suppression est refusée s’il est utilisé par un contenu publié."
        />
      </div>
    </div>
  );
}
