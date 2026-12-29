/**
 * Adds the four IT services introduced with the V2 site: API & automation,
 * UI/UX design, SEO & performance, maintenance & security.
 *
 *   pnpm db:seed:it-services            # dry run: shows what would be added
 *   pnpm db:seed:it-services --apply    # writes to DATABASE_URL
 *
 * Safe to run several times: a service whose key already exists is skipped, and
 * nothing is updated or deleted. Edit the texts afterwards in /admin/services.
 * The public pages pick them up when the services cache expires (1 day), or at
 * once after saving any service in the back office or redeploying.
 */
import { inArray } from "drizzle-orm";
import { scriptDb, schema } from "./db";

type L<T = string> = { fr: T; en: T };
type NewService = { key: string; icon: string; sortOrder: number; title: L; slug: L; short: L; description: L; features: L<string[]> };

const SERVICES: NewService[] = [
  {
    key: "api-automatisation",
    icon: "workflow",
    sortOrder: 5,
    title: { fr: "API et automatisation", en: "API & automation" },
    slug: { fr: "api-automatisation", en: "api-automation" },
    short: {
      fr: "API REST, intégrations et automatisation des tâches pour relier vos outils entre eux.",
      en: "REST APIs, integrations and workflow automation to connect your tools.",
    },
    description: {
      fr: "## Vos outils travaillent ensemble\nVotre site, votre CRM, votre stock et votre comptabilité contiennent souvent les mêmes informations. Nous les relions pour que chaque donnée soit saisie une seule fois.\n\n## Moins de tâches répétitives\nRapports, relances et synchronisations peuvent s’exécuter automatiquement, avec un suivi clair en cas d’erreur.",
      en: "## Tools that work together\nYour website, CRM, stock and accounting often hold the same information. We connect them so each piece of data is entered only once.\n\n## Fewer repetitive tasks\nReports, reminders and syncing can run automatically, with clear follow-up when something fails.",
    },
    features: {
      fr: ["API REST documentée", "Intégration de services externes", "Synchronisation des données", "Automatisation des tâches", "Journaux et alertes"],
      en: ["Documented REST API", "Third-party integrations", "Data synchronisation", "Workflow automation", "Logs and alerts"],
    },
  },
  {
    key: "ui-ux-design",
    icon: "layers",
    sortOrder: 6,
    title: { fr: "UI/UX design", en: "UI/UX design" },
    slug: { fr: "ui-ux-design", en: "ui-ux-design" },
    short: {
      fr: "Interfaces web, mobiles et logicielles claires, prototypées avant d’être développées.",
      en: "Clear web, mobile and software interfaces, prototyped before they are built.",
    },
    description: {
      fr: "## Des interfaces que l’on comprend tout de suite\nNous partons des tâches réelles de vos utilisateurs pour organiser les écrans, les contenus et les parcours.\n\n## Valider avant de développer\nUn prototype cliquable permet de tester les idées tôt, quand les changements coûtent encore peu.",
      en: "## Interfaces people understand right away\nWe start from what your users actually need to do, then organise screens, content and journeys around it.\n\n## Validate before building\nA clickable prototype lets you test ideas early, while changes are still inexpensive.",
    },
    features: {
      fr: ["Analyse des parcours", "Maquettes web, mobile et logiciel", "Prototype cliquable", "Système de composants", "Remise des fichiers sources"],
      en: ["User journey review", "Web, mobile and software mockups", "Clickable prototype", "Component system", "Source files handed over"],
    },
  },
  {
    key: "seo-performance",
    icon: "gauge",
    sortOrder: 7,
    title: { fr: "SEO et performance", en: "SEO & performance" },
    slug: { fr: "seo-performance", en: "seo-performance" },
    short: {
      fr: "SEO technique, vitesse de chargement et Core Web Vitals pour un site mieux compris et plus rapide.",
      en: "Technical SEO, loading speed and Core Web Vitals for a faster website that search engines understand.",
    },
    description: {
      fr: "## Des bases techniques solides\nUn site rapide et bien structuré est plus agréable à utiliser et plus facile à comprendre pour les moteurs de recherche.\n\n## Des mesures avant et après\nNous relevons l’état de départ, corrigeons par ordre de priorité, puis mesurons à nouveau. Aucune position n’est garantie, mais chaque amélioration est vérifiable.",
      en: "## Solid technical foundations\nA fast, well-structured website is more pleasant to use and easier for search engines to understand.\n\n## Measured before and after\nWe record the starting point, fix issues by priority, then measure again. No ranking is guaranteed, but every improvement can be checked.",
    },
    features: {
      fr: ["Audit SEO technique", "Optimisation des Core Web Vitals", "Structure et balisage des pages", "Données structurées", "Suivi dans Search Console"],
      en: ["Technical SEO audit", "Core Web Vitals optimisation", "Page structure and markup", "Structured data", "Search Console monitoring"],
    },
  },
  {
    key: "maintenance-securite",
    icon: "shield-check",
    sortOrder: 8,
    title: { fr: "Maintenance et sécurité", en: "Maintenance & security" },
    slug: { fr: "maintenance-site-web", en: "website-maintenance" },
    short: {
      fr: "Mises à jour, sauvegardes, sécurité et assistance technique pour un site fiable.",
      en: "Updates, backups, security and technical support for a reliable website.",
    },
    description: {
      fr: "## Un site suivi dans la durée\nMises à jour, sauvegardes et corrections sont faites régulièrement, sans attendre la panne.\n\n## Réduire les risques\nNous contrôlons les accès, les versions et la configuration, et corrigeons les vulnérabilités connues.",
      en: "## A website that is looked after\nUpdates, backups and fixes are done regularly, without waiting for something to break.\n\n## Lower the risks\nWe check access, versions and configuration, and fix known vulnerabilities.",
    },
    features: {
      fr: ["Mises à jour du site et des extensions", "Sauvegardes et restauration", "Contrôles de sécurité", "Corrections et petites évolutions", "Assistance technique"],
      en: ["Site and plugin updates", "Backups and restore", "Security checks", "Fixes and small improvements", "Technical support"],
    },
  },
];

async function main() {
  const apply = process.argv.includes("--apply");
  const { db, pool, transaction } = scriptDb();
  const existing = await db
    .select({ key: schema.services.key })
    .from(schema.services)
    .where(inArray(schema.services.key, SERVICES.map((s) => s.key)));
  const have = new Set(existing.map((r) => r.key));

  for (const s of SERVICES) {
    if (have.has(s.key)) {
      console.log(`• ${s.key}: already present, skipped`);
      continue;
    }
    if (!apply) {
      console.log(`+ ${s.key}: would be added (/services/${s.slug.fr}, /en/services/${s.slug.en})`);
      continue;
    }
    await transaction(async (tx) => {
      const [row] = await tx
        .insert(schema.services)
        .values({ key: s.key, icon: s.icon, status: "published", sortOrder: s.sortOrder })
        .onConflictDoNothing({ target: schema.services.key })
        .returning({ id: schema.services.id });
      if (!row) return;
      await tx.insert(schema.serviceTranslations).values(
        (["fr", "en"] as const).map((locale) => ({
          serviceId: row.id,
          locale,
          slug: s.slug[locale],
          title: s.title[locale],
          shortDescription: s.short[locale],
          description: s.description[locale],
          features: s.features[locale],
        })),
      );
    });
    console.log(`✔ ${s.key}: added`);
  }
  if (!apply) console.log("\nDry run, nothing was written. Add --apply to write.");
  await pool.end();
}

main().catch((e) => {
  console.error("✖", e instanceof Error ? e.message : e);
  process.exit(1);
});
