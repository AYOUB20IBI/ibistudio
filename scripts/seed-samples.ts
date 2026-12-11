/**
 * OPTIONAL sample data for local testing of the dashboard.
 * Every record is clearly labelled "[EXEMPLE]" and created as a DRAFT, so it is
 * never visible on the public website and never presented as real client work.
 *
 *   pnpm db:seed:samples          create samples
 *   pnpm db:seed:samples --clean  delete them again
 */
import { inArray, like } from "drizzle-orm";
import { scriptDb, schema } from "./db";

const SAMPLES = [
  { key: "site-web", fr: "Site vitrine", en: "Showcase website" },
  { key: "e-commerce", fr: "Boutique en ligne", en: "Online store" },
  { key: "logo", fr: "Création de logo", en: "Logo design" },
];

async function main() {
  const { db, pool } = scriptDb();
  const clean = process.argv.includes("--clean");

  const existing = await db
    .select({ projectId: schema.projectTranslations.projectId })
    .from(schema.projectTranslations)
    .where(like(schema.projectTranslations.title, "[EXEMPLE]%"));
  const ids = [...new Set(existing.map((e) => e.projectId))];

  if (clean) {
    if (ids.length) await db.delete(schema.projects).where(inArray(schema.projects.id, ids));
    console.log(`✔ removed ${ids.length} sample project(s)`);
    await pool.end();
    return;
  }
  if (ids.length) {
    console.log("• samples already exist, skipped");
    await pool.end();
    return;
  }

  const cats = await db.select().from(schema.categories);
  for (const [i, s] of SAMPLES.entries()) {
    const category = cats.find((c) => c.key === s.key);
    const [p] = await db
      .insert(schema.projects)
      .values({ categoryId: category?.id ?? null, status: "draft", sortOrder: 100 + i })
      .returning({ id: schema.projects.id });
    await db.insert(schema.projectTranslations).values([
      {
        projectId: p.id,
        locale: "fr",
        slug: `exemple-${i + 1}`,
        title: `[EXEMPLE] ${s.fr}`,
        excerpt: "Projet d’exemple à des fins de test — non publié.",
        description: "Ce projet est une **donnée d’exemple**. Remplacez-le par un projet réel avant toute publication.",
      },
      {
        projectId: p.id,
        locale: "en",
        slug: `sample-${i + 1}`,
        title: `[EXEMPLE] ${s.en}`,
        excerpt: "Sample project for testing purposes — not published.",
        description: "This project is **sample data**. Replace it with a real project before publishing anything.",
      },
    ]);
  }
  console.log(`✔ created ${SAMPLES.length} draft sample projects`);
  await pool.end();
}

main().catch((e) => {
  console.error("✖", e instanceof Error ? e.message : e);
  process.exit(1);
});
