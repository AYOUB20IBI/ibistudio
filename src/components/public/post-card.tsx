import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { PostCard as Post } from "@/server/data/public/content";
import { Cover } from "@/components/ui/media";
import { cn, formatDate } from "@/lib/utils";

const cover = "rounded-xl border border-line";
const stretched = "after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-red";

/** Article teaser. `row` puts the image beside the text. */
export async function PostCard({ locale, post, layout = "stack", large = false, headingLevel = 3, sizes }: { locale: Locale; post: Post; layout?: "stack" | "row"; large?: boolean; headingLevel?: 2 | 3; sizes: string }) {
  const [t, tc] = await Promise.all([getTranslations({ locale, namespace: "blogSection" }), getTranslations({ locale, namespace: "common" })]);
  const H = `h${headingLevel}` as const;
  return (
    <article className={cn("group relative", layout === "row" && "grid items-center gap-6 sm:grid-cols-[0.85fr_1fr]")}>
      <Cover src={post.cover} alt={post.coverAlt} sizes={sizes} placeholderLabel={tc("noCover")} className={cn(cover, "aspect-[16/10]")} imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-[1.025]" />
      <div className={layout === "stack" ? "mt-6" : ""}>
        {post.publishedAt && <time dateTime={post.publishedAt.toISOString()} className="font-mono text-xs text-muted">{formatDate(post.publishedAt, locale)}</time>}
        <H className={cn("mt-2 font-bold leading-[1.12] tracking-[-0.03em] transition-colors group-hover:text-red-text", large ? "text-h3" : "text-[1.4rem]")}>
          <Link href={{ pathname: "/blog/[slug]", params: { slug: post.slug } }} className={stretched}>{post.title}</Link>
        </H>
        {post.excerpt && <p className="mt-3 line-clamp-3 text-muted">{post.excerpt}</p>}
        <span aria-hidden className="mt-4 inline-flex items-center gap-2 text-[0.95rem] font-semibold">{t("read")} <ArrowRight className="size-4 text-red transition-transform group-hover:translate-x-1" /></span>
      </div>
    </article>
  );
}
