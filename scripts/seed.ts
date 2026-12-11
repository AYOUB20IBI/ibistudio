/**
 * Core content seed — safe to run several times (never overwrites edits).
 * Creates categories, services, technologies, FAQ entries and default settings.
 * It does NOT create projects, clients or testimonials.
 *
 *   pnpm db:seed
 */
import { eq, sql } from "drizzle-orm";
import { scriptDb, schema } from "./db";
import { DEFAULT_SETTINGS } from "../src/lib/validation/settings";

type L = { fr: string; en: string };

const CATEGORIES: { key: string; name: L; slug: L }[] = [
  { key: "site-web", name: { fr: "Site web", en: "Website" }, slug: { fr: "site-web", en: "website" } },
  { key: "e-commerce", name: { fr: "E-commerce", en: "E-commerce" }, slug: { fr: "e-commerce", en: "e-commerce" } },
  { key: "application-mobile", name: { fr: "Application mobile", en: "Mobile app" }, slug: { fr: "application-mobile", en: "mobile-app" } },
  { key: "logiciel-de-gestion", name: { fr: "Logiciel de gestion", en: "Management software" }, slug: { fr: "logiciel-de-gestion", en: "management-software" } },
  { key: "logo", name: { fr: "Logo", en: "Logo" }, slug: { fr: "logo", en: "logo" } },
  { key: "identite-visuelle", name: { fr: "Identité visuelle", en: "Visual identity" }, slug: { fr: "identite-visuelle", en: "visual-identity" } },
  { key: "design-graphique", name: { fr: "Design graphique", en: "Graphic design" }, slug: { fr: "design-graphique", en: "graphic-design" } },
  { key: "impression-numerique", name: { fr: "Impression numérique", en: "Digital printing" }, slug: { fr: "impression-numerique", en: "digital-printing" } },
];

type ServiceSeed = {
  key: string;
  icon: string;
  title: L;
  slug: L;
  short: L;
  description: L;
  features: { fr: string[]; en: string[] };
};

const SERVICES: ServiceSeed[] = [
  {
    key: "sites-web",
    icon: "globe",
    title: { fr: "Création de sites web", en: "Website design & development" },
    slug: { fr: "creation-de-sites-web", en: "website-design-development" },
    short: {
      fr: "Sites vitrines et sites institutionnels rapides, élégants et pensés pour convertir.",
      en: "Fast, elegant showcase and corporate websites built to convert.",
    },
    description: {
      fr: "## Un site qui vous ressemble\nNous concevons des sites sur mesure, du design à la mise en ligne : arborescence, maquettes, développement, contenus et référencement de base.\n\n## Pensé pour vos visiteurs\nChaque page est conçue pour être claire, rapide et accessible sur mobile comme sur ordinateur, avec des appels à l’action qui guident vers le contact.",
      en: "## A website that looks like you\nWe design custom websites from concept to launch: site structure, mockups, development, content and on-page SEO.\n\n## Built for your visitors\nEvery page is clear, fast and accessible on mobile and desktop, with calls to action that lead to contact.",
    },
    features: {
      fr: ["Design sur mesure et responsive", "Développement Next.js ou WordPress", "Optimisation des performances", "SEO technique de base", "Formulaires et intégrations", "Formation à la gestion du contenu"],
      en: ["Custom, responsive design", "Next.js or WordPress development", "Performance optimisation", "Technical SEO foundations", "Forms and integrations", "Content management training"],
    },
  },
  {
    key: "e-commerce",
    icon: "shopping-bag",
    title: { fr: "Développement e-commerce", en: "E-commerce development" },
    slug: { fr: "developpement-e-commerce", en: "e-commerce-development" },
    short: {
      fr: "Boutiques en ligne WooCommerce, Shopify ou sur mesure, prêtes à vendre.",
      en: "WooCommerce, Shopify or custom online stores, ready to sell.",
    },
    description: {
      fr: "## Vendre en ligne, simplement\nNous mettons en place des boutiques fiables : catalogue, paiement, livraison, gestion des commandes et tableaux de bord.\n\n## Une expérience d’achat fluide\nParcours d’achat optimisé, fiches produits soignées et pages rapides pour améliorer la conversion.",
      en: "## Selling online, made simple\nWe build reliable stores: catalogue, payment, shipping, order management and dashboards.\n\n## A smooth shopping experience\nOptimised checkout, polished product pages and fast loading to improve conversion.",
    },
    features: {
      fr: ["WooCommerce, Shopify ou sur mesure", "Paiement et livraison", "Gestion des stocks et commandes", "Fiches produits optimisées", "Suivi et statistiques"],
      en: ["WooCommerce, Shopify or custom", "Payment and shipping", "Stock and order management", "Optimised product pages", "Tracking and analytics"],
    },
  },
  {
    key: "applications-mobiles",
    icon: "smartphone",
    title: { fr: "Applications mobiles", en: "Mobile applications" },
    slug: { fr: "applications-mobiles", en: "mobile-applications" },
    short: {
      fr: "Applications Android et multiplateformes, intuitives et performantes.",
      en: "Intuitive, high-performing Android and cross-platform apps.",
    },
    description: {
      fr: "## De l’idée à l’application\nNous accompagnons la conception, le design d’interface, le développement et la publication de votre application.\n\n## Connectée à votre activité\nAPI, comptes utilisateurs, notifications et back-office : l’application s’intègre à vos outils.",
      en: "## From idea to app\nWe handle concept, interface design, development and store publishing.\n\n## Connected to your business\nAPIs, user accounts, notifications and back-office: the app fits into your tools.",
    },
    features: {
      fr: ["Conception UX/UI", "Android et multiplateforme", "API et back-office", "Notifications", "Publication sur les stores"],
      en: ["UX/UI design", "Android and cross-platform", "API and back-office", "Notifications", "Store publishing"],
    },
  },
  {
    key: "logiciels-de-gestion",
    icon: "layout-dashboard",
    title: { fr: "Logiciels de gestion", en: "Management software" },
    slug: { fr: "logiciels-de-gestion", en: "management-software" },
    short: {
      fr: "Outils métiers sur mesure : facturation, stocks, CRM, planning, reporting.",
      en: "Custom business tools: invoicing, stock, CRM, scheduling, reporting.",
    },
    description: {
      fr: "## Des outils adaptés à votre façon de travailler\nNous développons des applications web de gestion qui remplacent les tableurs et automatisent les tâches répétitives.\n\n## Sécurisés et évolutifs\nRôles et permissions, sauvegardes, historique des actions et évolutions selon vos besoins.",
      en: "## Tools that fit the way you work\nWe build web-based management applications that replace spreadsheets and automate repetitive tasks.\n\n## Secure and scalable\nRoles and permissions, backups, activity history and improvements as your needs grow.",
    },
    features: {
      fr: ["Analyse des processus", "Tableaux de bord et statistiques", "Rôles et permissions", "Exports et rapports", "Hébergement et sauvegardes"],
      en: ["Process analysis", "Dashboards and statistics", "Roles and permissions", "Exports and reports", "Hosting and backups"],
    },
  },
  {
    key: "developpement-sur-mesure",
    icon: "code-2",
    title: { fr: "Développement sur mesure", en: "Custom development" },
    slug: { fr: "developpement-sur-mesure", en: "custom-development" },
    short: {
      fr: "API, intégrations, automatisations et plateformes web spécifiques.",
      en: "APIs, integrations, automations and bespoke web platforms.",
    },
    description: {
      fr: "## Quand aucune solution existante ne suffit\nNous concevons des fonctionnalités et plateformes spécifiques : API, connecteurs, espaces clients, automatisations.\n\n## Une architecture solide\nCode typé, testé et documenté, choisi pour être maintenable dans le temps.",
      en: "## When no off-the-shelf tool fits\nWe build specific features and platforms: APIs, connectors, client portals, automations.\n\n## Solid architecture\nTyped, tested and documented code, chosen to stay maintainable over time.",
    },
    features: {
      fr: ["Architecture et conseil technique", "API et intégrations", "Espaces clients", "Automatisations", "Documentation"],
      en: ["Architecture and technical advice", "APIs and integrations", "Client portals", "Automations", "Documentation"],
    },
  },
  {
    key: "logos-identite",
    icon: "pen-tool",
    title: { fr: "Création de logos et identité visuelle", en: "Logo & visual identity design" },
    slug: { fr: "creation-de-logos-identite-visuelle", en: "logo-visual-identity-design" },
    short: {
      fr: "Logos, chartes graphiques et identités cohérentes pour des marques mémorables.",
      en: "Logos, brand guidelines and coherent identities for memorable brands.",
    },
    description: {
      fr: "## Une identité qui raconte votre marque\nRecherche, pistes créatives, logo, couleurs, typographies et déclinaisons.\n\n## Une charte pour rester cohérent\nNous livrons une charte graphique claire pour utiliser votre identité sur tous vos supports.",
      en: "## An identity that tells your story\nResearch, creative directions, logo, colours, typefaces and applications.\n\n## Guidelines to stay consistent\nWe deliver clear brand guidelines so your identity works across every medium.",
    },
    features: {
      fr: ["Recherche et pistes créatives", "Logo et variantes", "Palette et typographies", "Charte graphique", "Fichiers sources tous formats"],
      en: ["Research and creative directions", "Logo and variants", "Colour palette and typefaces", "Brand guidelines", "Source files in every format"],
    },
  },
  {
    key: "design-graphique",
    icon: "palette",
    title: { fr: "Design graphique", en: "Graphic design" },
    slug: { fr: "design-graphique", en: "graphic-design" },
    short: {
      fr: "Supports de communication print et digitaux : réseaux sociaux, brochures, affiches.",
      en: "Print and digital collateral: social media, brochures, posters.",
    },
    description: {
      fr: "## Des visuels qui communiquent\nVisuels pour réseaux sociaux, présentations, brochures, affiches et signalétique, dans le respect de votre identité.",
      en: "## Visuals that communicate\nSocial media visuals, presentations, brochures, posters and signage, true to your identity.",
    },
    features: {
      fr: ["Visuels réseaux sociaux", "Brochures et catalogues", "Affiches et flyers", "Présentations", "Packaging"],
      en: ["Social media visuals", "Brochures and catalogues", "Posters and flyers", "Presentations", "Packaging"],
    },
  },
  {
    key: "impression-numerique",
    icon: "printer",
    title: { fr: "Impression numérique", en: "Digital printing" },
    slug: { fr: "impression-numerique", en: "digital-printing" },
    short: {
      fr: "Cartes de visite, flyers, kakémonos et supports imprimés prêts à l’emploi.",
      en: "Business cards, flyers, roll-ups and ready-to-use printed materials.",
    },
    description: {
      fr: "## Du fichier à l’objet\nNous préparons vos fichiers pour l’impression et coordonnons la production de vos supports.",
      en: "## From file to finished piece\nWe prepare your files for print and coordinate the production of your materials.",
    },
    features: {
      fr: ["Cartes de visite", "Flyers et dépliants", "Kakémonos et bâches", "Préparation des fichiers", "Suivi de production"],
      en: ["Business cards", "Flyers and leaflets", "Roll-ups and banners", "Print-ready files", "Production follow-up"],
    },
  },
  {
    key: "maintenance-seo",
    icon: "rocket",
    title: { fr: "Maintenance et optimisation SEO", en: "Maintenance & SEO optimisation" },
    slug: { fr: "maintenance-optimisation-seo", en: "maintenance-seo-optimisation" },
    short: {
      fr: "Mises à jour, sécurité, performances et visibilité sur les moteurs de recherche.",
      en: "Updates, security, performance and search engine visibility.",
    },
    description: {
      fr: "## Un site toujours à jour\nMises à jour, sauvegardes, surveillance et corrections pour un site fiable.\n\n## Mieux référencé\nAudit technique, optimisation des performances, balisage et recommandations de contenu.",
      en: "## Always up to date\nUpdates, backups, monitoring and fixes for a reliable website.\n\n## Better visibility\nTechnical audit, performance optimisation, structured data and content recommendations.",
    },
    features: {
      fr: ["Mises à jour et sauvegardes", "Sécurité et surveillance", "Audit SEO technique", "Optimisation des performances", "Rapports réguliers"],
      en: ["Updates and backups", "Security and monitoring", "Technical SEO audit", "Performance optimisation", "Regular reports"],
    },
  },
];

const TECHNOLOGIES = [
  "Next.js", "React", "TypeScript", "Laravel", "PHP", "Node.js", "Java", "PostgreSQL", "MySQL",
  "WordPress", "WooCommerce", "Shopify", "Android", "Figma", "Tailwind CSS",
];

const FAQS: { q: L; a: L }[] = [
  {
    q: { fr: "Combien coûte un projet ?", en: "How much does a project cost?" },
    a: {
      fr: "Chaque projet est chiffré selon son périmètre : nombre de pages ou d’écrans, fonctionnalités, contenus et délais. Décrivez votre besoin via le formulaire de devis pour recevoir une proposition détaillée.",
      en: "Every project is priced according to its scope: number of pages or screens, features, content and timeline. Describe your needs through the quote form to receive a detailed proposal.",
    },
  },
  {
    q: { fr: "Comment se déroule un projet ?", en: "How does a project unfold?" },
    a: {
      fr: "En quatre étapes : découverte de vos besoins, conception (stratégie, design, architecture), développement avec points d’étape réguliers, puis livraison et accompagnement.",
      en: "In four steps: discovering your needs, design (strategy, interface, architecture), development with regular check-ins, then delivery and support.",
    },
  },
  {
    q: { fr: "Quelles sont les conditions de paiement ?", en: "What are the payment terms?" },
    a: {
      fr: "Les modalités sont précisées dans chaque devis. En général, un acompte est demandé au démarrage et le solde à la livraison ; un échéancier peut être proposé pour les projets importants.",
      en: "Terms are set out in each quote. Typically a deposit is requested at the start and the balance on delivery; a payment schedule can be offered for larger projects.",
    },
  },
  {
    q: { fr: "Proposez-vous la maintenance de sites web ?", en: "Do you offer website maintenance?" },
    a: {
      fr: "Oui. Nous proposons des formules de maintenance : mises à jour, sauvegardes, sécurité, corrections et petites évolutions.",
      en: "Yes. We offer maintenance plans: updates, backups, security, fixes and small improvements.",
    },
  },
  {
    q: { fr: "Travaillez-vous avec des clients internationaux ?", en: "Do you work with international clients?" },
    a: {
      fr: "Oui. Nous travaillons à distance, en français et en anglais, avec des clients au Maroc, en France, au Canada et ailleurs. Les devis peuvent être établis en MAD, EUR ou USD.",
      en: "Yes. We work remotely, in French and English, with clients in Morocco, France, Canada and beyond. Quotes can be issued in MAD, EUR or USD.",
    },
  },
  {
    q: { fr: "Vous occupez-vous de l’hébergement et du nom de domaine ?", en: "Do you handle hosting and domain names?" },
    a: {
      fr: "Nous pouvons vous conseiller, configurer l’hébergement et le nom de domaine, ou travailler avec vos prestataires existants. Les comptes restent à votre nom.",
      en: "We can advise you, set up hosting and the domain name, or work with your existing providers. Accounts remain in your name.",
    },
  },
  {
    q: { fr: "Réalisez-vous des développements sur mesure ?", en: "Do you build custom software?" },
    a: {
      fr: "Oui : API, intégrations, logiciels de gestion et plateformes spécifiques, conçus selon vos processus.",
      en: "Yes: APIs, integrations, management software and bespoke platforms designed around your processes.",
    },
  },
];

const slugOf = (s: string) => s.toLowerCase().replace(/\./g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  const { db, pool } = scriptDb();

  for (const [i, c] of CATEGORIES.entries()) {
    const [row] = await db
      .insert(schema.categories)
      .values({ key: c.key, sortOrder: i })
      .onConflictDoNothing({ target: schema.categories.key })
      .returning({ id: schema.categories.id });
    if (row) {
      await db.insert(schema.categoryTranslations).values([
        { categoryId: row.id, locale: "fr", name: c.name.fr, slug: c.slug.fr },
        { categoryId: row.id, locale: "en", name: c.name.en, slug: c.slug.en },
      ]);
    }
  }
  console.log("✔ categories");

  for (const [i, s] of SERVICES.entries()) {
    const [row] = await db
      .insert(schema.services)
      .values({ key: s.key, icon: s.icon, status: "published", sortOrder: i })
      .onConflictDoNothing({ target: schema.services.key })
      .returning({ id: schema.services.id });
    if (row) {
      await db.insert(schema.serviceTranslations).values(
        (["fr", "en"] as const).map((l) => ({
          serviceId: row.id,
          locale: l,
          slug: s.slug[l],
          title: s.title[l],
          shortDescription: s.short[l],
          description: s.description[l],
          features: s.features[l],
        })),
      );
    }
  }
  console.log("✔ services");

  await db
    .insert(schema.technologies)
    .values(TECHNOLOGIES.map((name) => ({ name, slug: slugOf(name) })))
    .onConflictDoNothing({ target: schema.technologies.slug });
  console.log("✔ technologies");

  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.faqs);
  if (n === 0) {
    for (const [i, f] of FAQS.entries()) {
      const [row] = await db.insert(schema.faqs).values({ status: "published", sortOrder: i }).returning({ id: schema.faqs.id });
      await db.insert(schema.faqTranslations).values([
        { faqId: row.id, locale: "fr", question: f.q.fr, answer: f.a.fr },
        { faqId: row.id, locale: "en", question: f.q.en, answer: f.a.en },
      ]);
    }
    console.log("✔ faq");
  } else console.log("• faq already present, skipped");

  const [existing] = await db.select().from(schema.settings).where(eq(schema.settings.key, "site"));
  if (!existing) {
    await db.insert(schema.settings).values({ key: "site", value: DEFAULT_SETTINGS });
    console.log("✔ settings");
  } else console.log("• settings already present, skipped");

  await pool.end();
}

main().catch((e) => {
  console.error("✖ seed failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
