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
  quality = 90,
  ...props
}: Omit<ImageProps, "src"> & { src: string; ref?: Ref<HTMLImageElement> }) {
  return <Image src={src} alt={alt} quality={quality} unoptimized={!isOptimizable(src)} {...props} />;
}

/** Branded placeholder when a project has no cover yet. */
export function CoverPlaceholder({ label, className, dark = false }: { label: string; className?: string; dark?: boolean }) {
  return (
    <div
      data-media
      className={cn(
        "flex size-full flex-col items-center justify-center gap-4",
        dark ? "bg-graphite" : "ib-hatch",
        className,
      )}
    >
      <LogoMark className="size-14 opacity-90" />
      <span className={cn("font-mono text-xs uppercase tracking-[0.14em]", dark ? "text-paper/60" : "text-muted")}>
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
