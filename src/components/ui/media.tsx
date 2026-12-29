import type { Ref } from "react";
import Image, { type ImageProps } from "next/image";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const OPTIMIZED_HOSTS = new Set(["res.cloudinary.com"]);

function isOptimizable(src: string) {
  try {
    return OPTIMIZED_HOSTS.has(new URL(src).hostname);
  } catch {
    return src.startsWith("/");
  }
}

/** next/image for Cloudinary; external URLs are rendered unoptimized but still lazy. */
export function SmartImage({
  src,
  alt,
  quality = 75,
  priority,
  ...props
}: Omit<ImageProps, "src" | "priority"> & { src: string; ref?: Ref<HTMLImageElement>; /** Above the fold: load at once, ahead of other images. */ priority?: boolean }) {
  const loading = priority ? ({ loading: "eager", fetchPriority: "high" } as const) : {};
  return <Image src={src} alt={alt} quality={quality} unoptimized={!isOptimizable(src)} {...loading} {...props} />;
}

/** Branded placeholder when a project has no cover yet. */
export function CoverPlaceholder({ label, className, dark = false }: { label: string; className?: string; dark?: boolean }) {
  return (
    <div
      data-media
      className={cn(
        "flex size-full flex-col items-center justify-center gap-4",
        dark ? "bg-graphite" : "bg-mist",
        className,
      )}
    >
      <LogoMark className="size-14 opacity-90" />
      <span className={cn("font-mono text-xs uppercase tracking-[0.06em]", dark ? "text-paper/60" : "text-muted")}>
        {label}
      </span>
    </div>
  );
}

export function Cover({
  src,
  alt,
  sizes,
  priority,
  placeholderLabel,
  className,
  imgClassName,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  placeholderLabel: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-mist", className)}>
      {src ? (
        <SmartImage
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imgClassName)}
        />
      ) : (
        <CoverPlaceholder label={placeholderLabel} />
      )}
    </div>
  );
}
