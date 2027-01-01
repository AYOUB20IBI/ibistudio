import { getTranslations } from "next-intl/server";
import { locales, type Locale } from "@/i18n/routing";
import { areasServed, officialProfiles } from "@/lib/schema";
import { publicPlans } from "@/lib/pricing";
import { absoluteUrl, localizedUrl } from "@/lib/seo";
import { listFaqs, listPosts } from "@/server/data/public/content";
import { listPublishedProjects } from "@/server/data/public/projects";
import { listServices } from "@/server/data/public/services";
import { getSiteSettings } from "@/server/data/public/settings";

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

async function section(locale: Locale) {
  const [settings, services, { items: projects }, faqs, { items: posts }, t, tp, tf, tb, tfr, tpr] = await Promise.all([
    getSiteSettings(),
    listServices(locale),
    listPublishedProjects(locale, { page: 1, pageSize: 50 }),
    listFaqs(locale),
    listPosts(locale, { page: 1, pageSize: 50 }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "projectsSection" }),
    getTranslations({ locale, namespace: "faq" }),
    getTranslations({ locale, namespace: "blogPage" }),
    getTranslations({ locale, namespace: "meta.france" }),
    getTranslations({ locale, namespace: "pricing" }),
  ]);
  const link = (title: string, url: string, text: string) => `- [${oneLine(title)}](${url})${text ? `: ${oneLine(text)}` : ""}`;
  const block = (title: string, rows: string[]) => (rows.length ? [`## ${title}`, "", ...rows, ""] : []);
  return [
    ...block(t("services"), services.map((s) => link(s.title, localizedUrl(locale, { pathname: "/services/[slug]", params: { slug: s.slug } }), s.shortDescription))),
    ...block(tpr("label"), publicPlans(settings, locale).map((p) => link(p.name, localizedUrl(locale, "/tarifs"), `${p.price ? `${tpr("from")} ${p.price}${p.monthly ? ` ${tpr("month")}` : ""}` : tpr("onQuote")}. ${p.summary}`))),
    ...block("France", [link(tfr("title"), localizedUrl(locale, "/developpeur-web-france"), tfr("description"))]),
    ...block(tp("label"), projects.map((p) => link(p.title, localizedUrl(locale, { pathname: "/projets/[slug]", params: { slug: p.slug } }), p.excerpt))),
    ...block(tb("label"), posts.map((p) => link(p.title, localizedUrl(locale, { pathname: "/blog/[slug]", params: { slug: p.slug } }), p.excerpt))),
    ...block(tf("label"), faqs.flatMap((f) => [`### ${oneLine(f.question)}`, "", oneLine(f.answer), ""])),
    ...block(t("contact"), [
      link(t("contact"), localizedUrl(locale, "/contact"), ""),
      link(t("quote"), localizedUrl(locale, "/devis"), ""),
      ...(settings.email ? [`- E-mail: ${settings.email}`] : []),
      ...(settings.phone ? [`- Tel: ${settings.phone}`] : []),
      `- ${areasServed(settings, locale).join(", ")}`,
      ...(locale === "fr" ? officialProfiles(settings).map((url) => `- ${url}`) : []),
    ]),
  ];
}

/** Plain summary of the site for AI assistants (llmstxt.org), generated from published content. */
export async function GET() {
  const settings = await getSiteSettings();
  if (!settings.seo.ai.llms) return new Response("Not found", { status: 404 });
  const [fr, en] = await Promise.all(locales.map(section));
  const intro = (l: Locale) => [`> ${oneLine(settings.description[l])}`, "", ...(settings.seo.ai.summary[l] ? [settings.seo.ai.summary[l], ""] : [])];
  const body = [`# ${settings.studioName}`, "", ...intro("fr"), absoluteUrl("/"), "", ...fr, `# ${settings.studioName} (English)`, "", ...intro("en"), ...en].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
