import { SmartImage } from "@/components/ui/media";
import { BrowserChrome } from "@/components/ui/showcase";

/**
 * Full-page website screenshot inside a browser window with its own scroll area,
 * so visitors can browse the whole page as if it were live. No JavaScript needed.
 */
export function ScrollPreview({
  image,
  url,
}: {
  image: { url: string; alt: string; width: number | null; height: number | null };
  url?: string | null;
}) {
  const width = image.width ?? 1440;
  const height = image.height ?? 3200;
  return (
    <figure className="mx-auto w-full max-w-[1200px] overflow-hidden rounded-[10px] border border-paper/10 bg-graphite shadow-[0_50px_100px_-40px_rgb(0_0_0/0.8)]">
      <BrowserChrome url={url} dark />
      <div
        className="ib-scroll-preview max-h-[78vh] overflow-y-auto overscroll-contain bg-paper"
        tabIndex={0}
        role="region"
        aria-label={image.alt}
      >
        <SmartImage
          src={image.url}
          alt={image.alt}
          width={width}
          height={height}
          sizes="(min-width:1240px) 1200px, 100vw"
          className="block h-auto w-full"
        />
      </div>
    </figure>
  );
}
