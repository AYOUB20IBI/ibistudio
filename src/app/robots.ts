import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { getSiteSettings } from "@/server/data/public/settings";

/** Assistants that read a page to answer someone and link to it. */
const AI_SEARCH = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User", "DuckAssistBot"];
/** Robots that collect text for AI models. Google-Extended also covers Gemini answers; it has no effect on Google Search. */
const AI_TRAINING = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent"];

const PRIVATE = ["/admin", "/api/"];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSiteSettings();
  const group = (userAgent: string[], allowed: boolean) => (allowed ? { userAgent, allow: "/", disallow: PRIVATE } : { userAgent, disallow: "/" });
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE }, group(AI_SEARCH, seo.ai.search), group(AI_TRAINING, seo.ai.training)],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
