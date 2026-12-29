import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SplitHeading, Reveal } from "@/components/animation/reveal";
import { Label } from "@/components/brand/graphics";
import { PostCard } from "@/components/public/post-card";
import { ButtonLink } from "@/components/ui/button";
import type { PostCard as Post, TestimonialItem } from "@/server/data/public/content";

/** Latest published articles. Renders nothing until there is something to read. */
export async function BlogSection({ locale, posts }: { locale: Locale; posts: Post[] }) {
  if (!posts.length) return null;
  const t = await getTranslations({ locale, namespace: "blogSection" });
  const [lead, ...rest] = posts;
  return (
    <section aria-labelledby="blog-title" className="section-pad border-t border-line">
      <div className="container-site">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-8 md:mb-16">
          <div>
            <Label className="mb-6">{t("label")}</Label>
            <SplitHeading id="blog-title" className="max-w-[18ch] text-h2 font-bold">{t("title")}<span className="text-red">.</span></SplitHeading>
          </div>
          <ButtonLink href="/blog" variant="outline">{t("cta")}</ButtonLink>
        </div>
        <Reveal className="grid gap-12 lg:grid-cols-2 lg:gap-0">
          <div data-reveal className="lg:border-r lg:border-line lg:pr-12"><PostCard locale={locale} post={lead} large sizes="(min-width:1024px) 45vw, 90vw" /></div>
          {rest.length > 0 && (
            <div className="grid content-start gap-10 lg:pl-12">
              {rest.slice(0, 2).map((p) => <div key={p.id} data-reveal><PostCard locale={locale} post={p} layout="row" sizes="(min-width:1024px) 20vw, 90vw" /></div>)}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/** Published testimonials only. */
export async function TestimonialsSection({ locale, items }: { locale: Locale; items: TestimonialItem[] }) {
  if (!items.length) return null;
  const t = await getTranslations({ locale, namespace: "testimonials" });
  return (
    <section aria-labelledby="testimonials-title" className="section-pad border-t border-line">
      <div className="container-site">
        <Label className="mb-6">{t("label")}</Label>
        <SplitHeading id="testimonials-title" className="mb-12 text-h2 font-bold">{t("title")}</SplitHeading>
        <Reveal className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure key={item.id} data-reveal className="flex flex-col rounded-xl border border-line p-7">
              <blockquote className="text-lead">{item.content}</blockquote>
              <figcaption className="mt-auto pt-6 text-[0.95rem]"><b className="font-semibold">{item.authorName}</b><span className="block text-muted">{[item.authorRole, item.company].filter(Boolean).join(", ")}</span></figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
