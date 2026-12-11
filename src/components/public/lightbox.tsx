"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SmartImage } from "@/components/ui/media";
import { gsap } from "@/components/animation/gsap";
import { cn } from "@/lib/utils";

export type LightboxImage = { url: string; alt: string; caption?: ReactNode; width?: number | null; height?: number | null };

/** Editorial gallery + accessible fullscreen viewer (native <dialog>). */
export function Gallery({
  images,
  variant = "editorial",
  tone = "light",
}: {
  images: LightboxImage[];
  variant?: "editorial" | "logos" | "masonry";
  tone?: "light" | "alternate";
}) {
  const t = useTranslations("common");
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const show = useCallback(
    (next: number) => {
      const i = (next + images.length) % images.length;
      setIndex(i);
      const el = stage.current;
      if (el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.fromTo(el, { autoAlpha: 0, scale: 0.98 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out" });
      }
    },
    [images.length],
  );

  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (!d.open) return;
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, show]);

  if (!images.length) return null;
  const current = images[index];

  const viewer = (
    <dialog
      ref={dialog}
      aria-label={t("imageOf", { index: index + 1, total: images.length })}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-ink/95 p-0 text-paper backdrop:bg-ink/80"
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-4 py-3 md:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-paper/70" aria-live="polite">
              {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex size-12 items-center justify-center hover:text-red"
              aria-label={t("close")}
              autoFocus
            >
              <X className="size-6" aria-hidden />
            </button>
          </div>
          <div className="relative flex-1">
            <div ref={stage} className="absolute inset-4 md:inset-x-24 md:inset-y-6">
              {current && <SmartImage src={current.url} alt={current.alt} fill sizes="100vw" className="object-contain" />}
            </div>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => show(index - 1)}
                  className="absolute left-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center bg-paper/10 hover:bg-red md:left-6"
                  aria-label={t("previous")}
                >
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => show(index + 1)}
                  className="absolute right-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center bg-paper/10 hover:bg-red md:right-6"
                  aria-label={t("next")}
                >
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </>
            )}
          </div>
          {current?.alt && <p className="px-4 pb-6 text-center text-sm text-paper/70 md:px-8">{current.alt}</p>}
        </div>
    </dialog>
  );

  if (variant === "masonry") {
    return (
      <>
        <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>li]:mb-6">
          {images.map((img, i) => (
            <li key={`${img.url}-${i}`} className="break-inside-avoid">
              <button
                type="button"
                onClick={() => open(i)}
                className="group relative block w-full bg-mist p-4 text-left transition-colors hover:bg-[#EDEDED] md:p-6"
                aria-label={t("openImage", { index: i + 1 })}
              >
                <div className="relative transition-transform duration-700 ease-out-expo group-hover:-translate-y-1">
                  {img.width && img.height ? (
                    <FadeImage
                      eager={i < 6}
                      src={img.url}
                      alt={img.alt}
                      width={img.width}
                      height={img.height}
                      sizes="(min-width:1280px) 440px, (min-width:1024px) 34vw, (min-width:640px) 50vw, 100vw"
                      className="h-auto w-full shadow-[0_18px_36px_-18px_rgb(8_8_8/0.35)]"
                    />
                  ) : (
                    <div className="relative aspect-[4/5]">
                      <FadeImage eager={i < 6} src={img.url} alt={img.alt} fill sizes="(min-width:1280px) 440px, (min-width:1024px) 34vw, (min-width:640px) 50vw, 100vw" className="object-contain" />
                    </div>
                  )}
                </div>
                <span className="absolute right-6 top-6 inline-flex size-10 items-center justify-center bg-paper text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:right-8 md:top-8">
                  <Expand className="size-4" aria-hidden />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {viewer}
      </>
    );
  }

  return (
    <>
      <ul
        className={cn(
          variant === "logos"
            ? "grid gap-px bg-line sm:grid-cols-2"
            : "grid gap-6 md:grid-cols-2 [&>li:nth-child(3n+1)]:md:col-span-2",
        )}
      >
        {images.map((img, i) => (
          <li
            key={`${img.url}-${i}`}
            className={cn(variant === "logos" && (tone === "alternate" && i % 2 === 1 ? "bg-ink" : "bg-paper"))}
          >
            <button
              type="button"
              onClick={() => open(i)}
              className="group relative block w-full text-left"
              aria-label={t("openImage", { index: i + 1 })}
            >
              <div className={cn("relative overflow-hidden", variant === "logos" ? "aspect-square" : i % 3 === 0 ? "aspect-[16/9]" : "aspect-[4/3]")}>
                <FadeImage
                  eager={i < 4}
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes={variant === "logos" ? "(min-width:640px) 45vw, 100vw" : "(min-width:768px) 60vw, 100vw"}
                  className={cn(
                    "transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.03]",
                    variant === "logos" ? "object-contain p-12 md:p-20" : "object-cover",
                  )}
                />
              </div>
              <span className="absolute bottom-4 right-4 inline-flex size-11 items-center justify-center bg-paper text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand className="size-4" aria-hidden />
              </span>
            </button>
            {img.caption}
          </li>
        ))}
      </ul>

      {viewer}
    </>
  );
}

/**
 * Image that starts loading right away when `eager` (no lazy wait for scroll)
 * and fades in as soon as it has decoded, instead of a scroll-triggered reveal.
 */
function FadeImage({ eager, className, ...props }: ComponentProps<typeof SmartImage> & { eager?: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);
  return (
    <SmartImage
      ref={ref}
      loading={eager ? "eager" : "lazy"}
      onLoad={() => setLoaded(true)}
      className={cn("transition-opacity duration-500 ease-out", loaded ? "opacity-100" : "opacity-0", className)}
      {...props}
    />
  );
}
