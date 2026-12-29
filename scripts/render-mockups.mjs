/**
 * Renders the demonstration interfaces of the service pages to
 * public/mockups/<key>-<locale>.webp, used where they appear small and often.
 * Run it again after changing src/components/mock/mocks.tsx:
 *
 *   pnpm build && pnpm start        # in another terminal
 *   npx -y -p playwright -p sharp node scripts/render-mockups.mjs [http://localhost:3000]
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const load = createRequire(process.env.TOOLS_DIR ? path.join(process.env.TOOLS_DIR, "x.js") : import.meta.url);
const { chromium } = load("playwright");
const sharp = load("sharp");
const base = process.argv[2] ?? "http://localhost:3000";
const out = path.resolve("public/mockups");
const WIDTH = 720;

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
const sizes = {};
for (const locale of ["fr", "en"]) {
  const index = locale === "fr" ? "/services" : "/en/services";
  await page.goto(base + index);
  const links = await page.locator("main article a, main li a").evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href")))]);
  for (const href of links.filter((h) => h.startsWith(`${index}/`))) {
    await page.goto(base + href);
    const key = await page.evaluate((width) => {
      const visual = document.querySelector("[data-service-visual]");
      if (!visual || visual.querySelector("img")) return null; // real project screenshot
      const stage = document.createElement("div");
      stage.id = "stage";
      stage.style.cssText = `width:${width}px`;
      stage.append(visual.firstElementChild.cloneNode(true));
      document.documentElement.style.background = "transparent";
      document.body.style.cssText = "background:transparent;margin:0;padding:24px";
      document.body.replaceChildren(stage);
      // Shadows are added back in CSS, so the image is cropped to the interface.
      stage.querySelectorAll("*").forEach((el) => (el.style.boxShadow = "none"));
      return visual.dataset.serviceVisual;
    }, WIDTH);
    if (!key) continue;
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ omitBackground: true, fullPage: true });
    const { data, info } = await sharp(png).trim().webp({ quality: 82, alphaQuality: 90 }).toBuffer({ resolveWithObject: true });
    await writeFile(path.join(out, `${key}-${locale}.webp`), data);
    sizes[key] = [info.width, info.height];
    console.log(key, locale, info.width, info.height, `${Math.round(info.size / 1024)} KB`);
  }
}
await writeFile(path.resolve("src/components/mock/sizes.json"), `${JSON.stringify(sizes, null, 2)}\n`);
await browser.close();
