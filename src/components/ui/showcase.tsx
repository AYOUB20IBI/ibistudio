import { Lock } from "lucide-react";
import { SmartImage, CoverPlaceholder } from "./media";
import { cn } from "@/lib/utils";

function hostOf(url: string | null | undefined) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Minimal browser chrome (dots + address bar) around a website screenshot. */
export function BrowserChrome({ url, dark = false, className }: { url?: string | null; dark?: boolean; className?: string }) {
  const host = hostOf(url);
  return (
    <div
      className={cn(
        "flex h-7 shrink-0 items-center gap-3 border-b px-3 md:h-9 md:px-4",
        dark ? "border-paper/10 bg-graphite" : "border-line bg-[#F0F0F0]",
        className,
      )}
      aria-hidden
    >
      <span className="flex gap-1.5">
        <span className="size-2 rounded-full bg-red md:size-2.5" />
        <span className={cn("size-2 rounded-full md:size-2.5", dark ? "bg-paper/25" : "bg-ink/15")} />
        <span className={cn("size-2 rounded-full md:size-2.5", dark ? "bg-paper/25" : "bg-ink/15")} />
      </span>
      {host && (
        <span
          className={cn(
            "mx-auto flex h-4 max-w-[60%] items-center gap-1.5 truncate rounded-full px-3 font-mono text-[0.6rem] md:h-5 md:text-[0.68rem]",
            dark ? "bg-paper/10 text-paper/70" : "bg-paper text-muted",
          )}
        >
          <Lock className="size-2.5 shrink-0" />
          <span className="truncate">{host}</span>
        </span>
      )}
    </div>
  );
}

/** Website screenshot framed in a browser window, top of the page kept visible. */
export function BrowserFrame({
  src,
  alt,
  url,
  sizes,
  priority,
  dark,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  url?: string | null;
  sizes: string;
  priority?: boolean;
  dark?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-[6px] border shadow-[0_40px_80px_-40px_rgb(8_8_8/0.55),0_12px_24px_-12px_rgb(8_8_8/0.18)]",
        dark ? "border-paper/10 bg-graphite" : "border-ink/10 bg-paper",
        className,
      )}
    >
      <BrowserChrome url={url} dark={dark} />
      <div className="relative aspect-[16/10] overflow-hidden bg-mist">
        <SmartImage src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover object-top", imgClassName)} />
      </div>
    </div>
  );
}

/**
 * Presentation of a project visual inside a fixed-ratio stage:
 * - "web": screenshot in a browser frame on a hatched / dark backdrop
 * - "print": artwork shown whole (object-contain) on a light backdrop, never cropped
 */
export function ProjectVisual({
  src,
  alt,
  presentation,
  url,
  sizes,
  priority,
  placeholderLabel,
  tone = "light",
  className,
  innerClassName,
}: {
  src: string | null;
  alt: string;
  presentation: "web" | "print";
  url?: string | null;
  sizes: string;
  priority?: boolean;
  placeholderLabel: string;
  tone?: "light" | "dark";
  className?: string;
  innerClassName?: string;
}) {
  const dark = tone === "dark";
  if (!src) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <CoverPlaceholder label={placeholderLabel} dark={dark} />
      </div>
    );
  }
  return (
    <div
      data-media
      className={cn(
        "relative flex items-center justify-center overflow-hidden",
        dark ? "bg-ink" : presentation === "web" ? "ib-hatch" : "bg-mist",
        className,
      )}
    >
      {presentation === "web" ? (
        <div className={cn("w-[86%] max-w-[1400px] transition-transform duration-[1.2s] ease-out-expo", innerClassName)}>
          <BrowserFrame src={src} alt={alt} url={url} sizes={sizes} priority={priority} dark={dark} />
        </div>
      ) : (
        <div className={cn("absolute inset-[5%] transition-transform duration-[1.2s] ease-out-expo", innerClassName)}>
          <SmartImage
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-contain drop-shadow-[0_24px_40px_rgb(8_8_8/0.22)]"
          />
        </div>
      )}
    </div>
  );
}
