/**
 * SEO content: search titles and descriptions for the portfolio, descriptive
 * alternative texts, and three first blog articles (French and English).
 *
 *   pnpm db:seed:seo            # dry run: shows what would be written
 *   pnpm db:seed:seo --apply    # writes to DATABASE_URL
 *
 * Safe to run several times. An SEO field is filled only when it is empty, an
 * alternative text is replaced only when it still is the original generic one,
 * and an article whose address already exists is skipped. Nothing is deleted.
 */
import { and, eq, inArray } from "drizzle-orm";
import { scriptDb, schema } from "./db";

type L = { fr: string; en: string };
const LOCALES = ["fr", "en"] as const;

/** `name` is the site name as written in the original alternative texts. */
type ProjectSeo = { slug: string; name: string; title: L; description: L; what: L };

const PROJECTS: ProjectSeo[] = [
  {
    slug: "mourena-boutique-en-ligne", name: "Mourena",
    title: { fr: "Mourena : boutique de montres connectées", en: "Mourena: online smartwatch store" },
    description: {
      fr: "Création de la boutique en ligne Mourena avec WooCommerce : montres connectées, écouteurs et enceintes Bluetooth, livrés partout au Maroc.",
      en: "How we built the Mourena online store with WooCommerce: smartwatches, earbuds and Bluetooth speakers, delivered across Morocco.",
    },
    what: { fr: "boutique en ligne de montres connectées et d’audio", en: "online store for smartwatches and audio" },
  },
  {
    slug: "la-maison-d-edith-wedding-planner", name: "La Maison d’Édith",
    title: { fr: "La Maison d’Édith : site de wedding planner", en: "La Maison d’Édith: wedding planner website" },
    description: {
      fr: "Création du site vitrine d’une wedding planner avec WordPress : offres d’accompagnement, décoration, galerie et formulaire de contact.",
      en: "Showcase website for a wedding planner, built with WordPress: planning packages, decoration, photo gallery and contact form.",
    },
    what: { fr: "site vitrine d’une wedding planner", en: "showcase site for a wedding planner" },
  },
  {
    slug: "oramedex-materiel-medical", name: "Oramedex",
    title: { fr: "Oramedex : vente de matériel médical", en: "Oramedex: medical equipment store" },
    description: {
      fr: "Création de la boutique Oramedex avec WooCommerce : matériel médical, diagnostic, consommables et parapharmacie, livrés au Maroc.",
      en: "How we built the Oramedex store with WooCommerce: medical equipment, diagnostic devices and consumables, delivered across Morocco.",
    },
    what: { fr: "boutique en ligne de matériel médical", en: "online store for medical equipment" },
  },
  {
    slug: "zenith-world-trade", name: "Zénith World Trade",
    title: { fr: "Zénith World Trade : site d’import-export", en: "Zénith World Trade: import-export website" },
    description: {
      fr: "Création du site d’une société d’import-export et de logistique à Casablanca : fret maritime, aérien et terrestre, et dédouanement.",
      en: "Website for an import-export and logistics company based in Casablanca: sea, air and road freight, and customs clearance.",
    },
    what: { fr: "site d’une société d’import-export et de logistique", en: "site for an import-export and logistics company" },
  },
  {
    slug: "mjd-advisory", name: "MJD Advisory",
    title: { fr: "MJD Advisory : site de cabinet de conseil", en: "MJD Advisory: consulting firm website" },
    description: {
      fr: "Création du site d’un cabinet de conseil en stratégie, diplomatie et développement durable, actif en Afrique, en Asie et au Moyen-Orient.",
      en: "Website for a strategy, diplomacy and sustainability consulting firm working across Africa, Asia and the Middle East.",
    },
    what: { fr: "site d’un cabinet de conseil international", en: "site for an international consulting firm" },
  },
  {
    slug: "digivam-agence-digitale", name: "Digivam",
    title: { fr: "Digivam : site d’agence digitale au Maroc", en: "Digivam: digital agency website" },
    description: {
      fr: "Création du site de Digivam, agence de transformation digitale au Maroc : présentation des services de stratégie, design et développement.",
      en: "Website for Digivam, a digital transformation agency in Morocco, presenting its strategy, design and development services.",
    },
    what: { fr: "site d’une agence de transformation digitale", en: "site for a digital transformation agency" },
  },
  {
    slug: "sparksup-formation", name: "SparksUp Formation",
    title: { fr: "SparksUp : site de formation en alternance", en: "SparksUp: work-study training website" },
    description: {
      fr: "Création du site d’un organisme de formation parisien qui met en relation étudiants et entreprises autour de parcours en alternance.",
      en: "Website for a Paris training provider that connects students and companies through certified work-study programmes.",
    },
    what: { fr: "site d’un organisme de formation en alternance", en: "site for a work-study training provider" },
  },
  {
    slug: "para-lik-parapharmacie", name: "Para lik",
    title: { fr: "Para lik : parapharmacie en ligne", en: "Para lik: online parapharmacy" },
    description: {
      fr: "Création de la parapharmacie en ligne Para lik avec WooCommerce : produits de santé, de beauté et de bien-être, panier et commande.",
      en: "How we built the Para lik online parapharmacy with WooCommerce: health, beauty and wellness products, cart and ordering.",
    },
    what: { fr: "parapharmacie en ligne", en: "online parapharmacy" },
  },
  {
    slug: "mzoda-parapharmacie", name: "MZODA",
    title: { fr: "MZODA : boutique de parapharmacie", en: "MZODA: parapharmacy online store" },
    description: {
      fr: "Création de la boutique MZODA avec WooCommerce : produits médicaux, soins, hygiène et protection, pour une parapharmacie au Maroc.",
      en: "How we built the MZODA store with WooCommerce for a Moroccan parapharmacy: medical products, skincare, hygiene and protection.",
    },
    what: { fr: "boutique de parapharmacie au Maroc", en: "parapharmacy store in Morocco" },
  },
  {
    slug: "mupa-maroc-chaussures", name: "MUPA Maroc",
    title: { fr: "MUPA Maroc : boutique de chaussures femme", en: "MUPA Maroc: women’s shoes online store" },
    description: {
      fr: "Création de la boutique en ligne MUPA Maroc avec WooCommerce : chaussures femme turques haut de gamme, livrées partout au Maroc.",
      en: "How we built the MUPA Maroc online store with WooCommerce: premium Turkish women’s shoes, delivered across Morocco.",
    },
    what: { fr: "boutique en ligne de chaussures femme", en: "online store for women’s shoes" },
  },
  {
    slug: "2aaz-gamer-boutique-gaming", name: "2aaz Gamer",
    title: { fr: "2aaz Gamer : boutique gaming en ligne", en: "2aaz Gamer: online gaming store" },
    description: {
      fr: "Création de la boutique en ligne 2aaz Gamer avec WooCommerce : claviers, souris, tapis, écrans et accessoires pour joueurs.",
      en: "How we built the 2aaz Gamer online store with WooCommerce: keyboards, mice, mouse pads, monitors and gaming accessories.",
    },
    what: { fr: "boutique en ligne de matériel gaming", en: "online store for gaming gear" },
  },
  {
    slug: "luxury-pool-piscines", name: "Luxury Pool",
    title: { fr: "Luxury Pool : site de piscines haut de gamme", en: "Luxury Pool: premium pools website" },
    description: {
      fr: "Création du site Luxury Pool : services haut de gamme pour piscines et boutique WooCommerce de matériel et d’accessoires.",
      en: "How we built the Luxury Pool website: premium pool services and a WooCommerce store for equipment and accessories.",
    },
    what: { fr: "services et boutique pour piscines haut de gamme", en: "premium pool services and store" },
  },
];

const ORIGINAL_COVER = (p: ProjectSeo): L => ({ fr: `Page d’accueil du site ${p.name}`, en: `Homepage of ${p.name}` });
const ORIGINAL_FULL = (p: ProjectSeo): L => ({ fr: `Site ${p.name} — page complète`, en: `${p.name} website — full page` });
const de = (name: string) => (/^[AEIOUYÉ]/i.test(name) ? `d’${name}` : `de ${name}`);
const COVER = (p: ProjectSeo): L => ({ fr: `Page d’accueil ${de(p.name)}, ${p.what.fr}`, en: `${p.name} homepage, ${p.what.en}` });
const FULL = (p: ProjectSeo): L => ({ fr: `Page complète ${de(p.name)}, ${p.what.fr}`, en: `Full page of ${p.name}, ${p.what.en}` });

/** [[service-key|text]] becomes a link to that service, [[/path|text]] a link to a page. */
type Post = { cover: { project: string } | { file: string }; coverAlt: L; slug: L; title: L; excerpt: L; seoTitle: L; seoDescription: L; content: L };

const POSTS: Post[] = [
  {
    cover: { file: "/mockups/ui-ux-design-fr.webp" },
    coverAlt: { fr: "Maquette d’une page web avec ses composants", en: "Web page mockup with its components" },
    slug: { fr: "prix-creation-site-web-maroc", en: "website-cost-morocco" },
    title: { fr: "Combien coûte la création d’un site web au Maroc ?", en: "How much does a website cost in Morocco?" },
    excerpt: {
      fr: "Deux devis pour « un site web » peuvent être très éloignés. Voici ce qui fait varier le prix, et comment comparer des offres sur la même base.",
      en: "Two quotes for “a website” can be far apart. Here is what changes the price, and how to compare offers on the same basis.",
    },
    seoTitle: { fr: "Prix de création d’un site web au Maroc", en: "Website cost in Morocco: what to know" },
    seoDescription: {
      fr: "Ce qui fait varier le prix d’un site web au Maroc : pages, design, boutique, contenus, hébergement. Et les questions à poser avant de signer.",
      en: "What changes the price of a website in Morocco: pages, design, online store, content and hosting. And the questions to ask before you sign.",
    },
    content: {
      fr: `Il n’existe pas de prix unique pour un site web. Un site de trois pages et une boutique de cinq cents produits ne demandent pas le même travail. Un devis devient clair quand on sait ce qu’il contient.

## Ce qui fait varier le prix

- **Le type de site.** Une landing page, un site vitrine, une boutique et une application web n’ont ni le même nombre d’écrans ni les mêmes fonctions.
- **Le design.** Adapter un thème existant prend moins de temps que dessiner une interface pour votre marque.
- **Les contenus.** Textes, photos et traductions : s’ils ne sont pas prêts, quelqu’un doit les produire.
- **Les fonctions.** Paiement en ligne, réservation, espace client, liaison avec un logiciel de stock. Chaque fonction se développe, puis se teste.
- **Les langues.** Un site en français et en arabe ou en anglais demande deux versions de chaque page.

## Les frais après la mise en ligne

Le prix de création n’est pas le coût total. Prévoyez aussi :

- le nom de domaine, à renouveler chaque année ;
- l’hébergement ;
- les extensions ou abonnements payants, par exemple celui de Shopify ;
- la [[maintenance-securite|maintenance du site]] : mises à jour, sauvegardes et corrections.

Demandez que ces montants soient écrits dans le devis, même s’ils sont payés à un autre fournisseur.

## Comparer deux devis

Envoyez la même demande à chaque prestataire, puis vérifiez ces points :

1. Combien de pages et de modèles de page sont prévus ?
2. Qui écrit les textes et qui fournit les images ?
3. La version mobile et le référencement de base sont-ils inclus ?
4. Combien de corrections sont comprises ?
5. Le nom de domaine, le code et les accès sont-ils à votre nom ?
6. Qui intervient en cas de panne, et dans quelles conditions ?

Un devis moins cher qui ne répond pas à ces questions peut coûter davantage ensuite.

## Réduire le budget sans abîmer le site

Commencez par les pages qui servent vraiment à vos clients, puis ajoutez le reste plus tard. Préparez vos textes et vos photos avant le début du projet. Choisissez un outil que vous saurez mettre à jour vous-même.

## Obtenir un chiffre pour votre projet

Le plus simple est de décrire votre besoin : activité, pages, fonctions, date souhaitée. Nous répondons avec une proposition détaillée. Vous pouvez [[/devis|demander un devis]] ou lire ce que comprend notre service de [[sites-web|création de site web]].`,
      en: `There is no single price for a website. A three-page site and a store with five hundred products do not take the same work. A quote becomes clear once you know what it contains.

## What changes the price

- **The type of site.** A landing page, a showcase site, a store and a web application differ in screens and in features.
- **The design.** Adapting an existing theme takes less time than designing an interface for your brand.
- **The content.** Text, photos and translations: if they are not ready, someone has to produce them.
- **The features.** Online payment, booking, customer accounts, a link with stock software. Each one is built, then tested.
- **The languages.** A site in French and in Arabic or English needs two versions of every page.

## Costs after launch

The build price is not the total cost. Also plan for:

- the domain name, renewed every year;
- hosting;
- paid plugins or subscriptions, such as Shopify’s;
- [[maintenance-securite|website maintenance]]: updates, backups and fixes.

Ask for these amounts in writing, even when they are paid to another supplier.

## Comparing two quotes

Send the same request to each provider, then check these points:

1. How many pages and page templates are planned?
2. Who writes the text and who supplies the images?
3. Are the mobile version and basic search optimisation included?
4. How many rounds of changes are covered?
5. Are the domain name, the code and the accounts in your name?
6. Who steps in when something breaks, and on what terms?

A cheaper quote that leaves these questions open can cost more later.

## Lowering the budget without harming the site

Start with the pages your customers really need, then add the rest later. Prepare your text and photos before the project begins. Choose a tool you can update yourself.

## Getting a figure for your project

The simplest way is to describe what you need: your business, pages, features and target date. We reply with a detailed proposal. You can [[/devis|request a quote]] or read what our [[sites-web|website design and development]] service includes.`,
    },
  },
  {
    cover: { project: "mourena-boutique-en-ligne" },
    coverAlt: { fr: "Page d’accueil d’une boutique en ligne créée avec WooCommerce", en: "Homepage of an online store built with WooCommerce" },
    slug: { fr: "shopify-woocommerce-ou-sur-mesure", en: "shopify-woocommerce-or-custom" },
    title: { fr: "Shopify, WooCommerce ou sur mesure : que choisir ?", en: "Shopify, WooCommerce or custom: which one to choose?" },
    excerpt: {
      fr: "Les trois solutions permettent de vendre en ligne. Le bon choix dépend de votre catalogue, de votre budget mensuel et de ce que vous voulez contrôler.",
      en: "All three let you sell online. The right choice depends on your catalogue, your monthly budget and how much you want to control.",
    },
    seoTitle: { fr: "Shopify, WooCommerce ou sur mesure au Maroc", en: "Shopify, WooCommerce or custom store" },
    seoDescription: {
      fr: "Shopify, WooCommerce ou boutique sur mesure : avantages, limites et coûts de chaque solution pour lancer un site e-commerce au Maroc.",
      en: "Shopify, WooCommerce or a custom store: the strengths, limits and costs of each option for launching an e-commerce site in Morocco.",
    },
    content: {
      fr: `Vous voulez vendre en ligne et l’on vous propose trois solutions différentes. Aucune n’est la meilleure pour tout le monde. Voici comment les comparer.

## Shopify : rapide à lancer, avec un abonnement

Shopify est un service hébergé. Vous payez un abonnement mensuel, et l’éditeur s’occupe du serveur, des mises à jour et de la sécurité de la plateforme.

- **Convient si** vous voulez démarrer vite et gérer vos produits sans vous occuper de technique.
- **À vérifier** : le coût mensuel avec les applications payantes, et les moyens de paiement disponibles pour une entreprise au Maroc.
- **Limite** : certaines parties, comme le parcours de commande, se modifient peu selon la formule.

## WooCommerce : plus de liberté, plus d’entretien

WooCommerce est une extension gratuite de WordPress. Vous choisissez l’hébergement et vous gardez la main sur le site et ses données.

- **Convient si** vous voulez aussi un vrai site de contenu, ou des réglages précis pour la livraison et le paiement à la livraison.
- **À vérifier** : la qualité de l’hébergement et le nombre d’extensions installées.
- **Limite** : les mises à jour et les sauvegardes sont à votre charge, ou à celle de votre prestataire.

## Sur mesure : quand la boutique a ses propres règles

Une boutique développée sur mesure a du sens quand votre fonctionnement ne rentre pas dans un outil standard : prix par client, produits configurables, liaison avec un logiciel interne.

- **Convient si** la vente en ligne est au cœur de votre activité et suit des règles particulières.
- **À vérifier** : la documentation, la propriété du code et la maintenance.
- **Limite** : le budget de départ et le délai sont plus élevés.

## Quatre questions pour décider

1. Combien de produits et de variantes allez-vous gérer ?
2. Quels moyens de paiement vos clients utilisent-ils vraiment ?
3. Qui mettra la boutique à jour chaque semaine ?
4. Le stock doit-il être synchronisé avec un magasin ou un logiciel ?

## Peut-on changer plus tard ?

Oui. Les produits et les clients s’exportent en général d’une solution à l’autre. Le design et les réglages sont à refaire, et les anciennes adresses doivent être redirigées pour ne pas perdre le référencement acquis.

Nous travaillons avec ces trois solutions. Découvrez notre service de [[e-commerce|développement e-commerce]], regardez [[/projets|les boutiques déjà réalisées]] ou [[/devis|décrivez votre projet]].`,
      en: `You want to sell online and you have been offered three different solutions. None is the best for everyone. Here is how to compare them.

## Shopify: quick to launch, with a subscription

Shopify is a hosted service. You pay a monthly subscription, and the company takes care of the server, updates and platform security.

- **A good fit if** you want to start quickly and manage products without handling the technical side.
- **Check** the monthly cost including paid apps, and the payment methods available to a company in Morocco.
- **Limit**: some parts, such as the checkout, can only be changed a little depending on your plan.

## WooCommerce: more freedom, more upkeep

WooCommerce is a free WordPress plugin. You choose the hosting and keep control of the site and its data.

- **A good fit if** you also want a real content site, or precise settings for delivery and cash on delivery.
- **Check** the quality of the hosting and the number of plugins installed.
- **Limit**: updates and backups are up to you, or to your provider.

## Custom: when the store has its own rules

A custom store makes sense when the way you work does not fit a standard tool: prices per customer, configurable products, a link with internal software.

- **A good fit if** online sales are central to your business and follow specific rules.
- **Check** the documentation, who owns the code, and maintenance.
- **Limit**: the starting budget and the timeline are higher.

## Four questions to help you decide

1. How many products and variants will you manage?
2. Which payment methods do your customers actually use?
3. Who will update the store every week?
4. Does stock need to be synchronised with a shop or with software?

## Can you switch later?

Yes. Products and customers can usually be exported from one solution to another. The design and settings have to be redone, and old addresses must be redirected so you keep the search visibility you have earned.

We work with all three. See our [[e-commerce|e-commerce development]] service, look at [[/projets|the stores we have delivered]] or [[/devis|describe your project]].`,
    },
  },
  {
    cover: { file: "/mockups/seo-performance-fr.webp" },
    coverAlt: { fr: "Exemple de contrôle technique du référencement d’un site", en: "Sample technical SEO check of a website" },
    slug: { fr: "apparaitre-sur-google-casablanca", en: "show-up-on-google-casablanca" },
    title: { fr: "Comment apparaître sur Google à Casablanca ?", en: "How to show up on Google in Casablanca" },
    excerpt: {
      fr: "Une fiche Google complète, un site clair et des avis réels : les bases du référencement local, dans l’ordre où il vaut mieux les faire.",
      en: "A complete Google listing, a clear website and real reviews: the basics of local search, in the order that works best.",
    },
    seoTitle: { fr: "Apparaître sur Google à Casablanca", en: "Show up on Google in Casablanca" },
    seoDescription: {
      fr: "Référencement local à Casablanca : fiche Google Business, pages de services, avis clients et vitesse du site. Les étapes à suivre dans l’ordre.",
      en: "Local SEO in Casablanca: Google Business listing, service pages, customer reviews and site speed. The steps to follow, in order.",
    },
    content: {
      fr: `Quand une personne cherche un service « à Casablanca », Google affiche souvent une carte avec quelques entreprises, puis des sites. Vous pouvez travailler les deux.

## 1. Créer et valider votre fiche Google

La fiche Google Business Profile, autrefois appelée Google My Business, est gratuite. Elle affiche votre nom, vos horaires, votre téléphone et vos avis sur Google et sur Maps.

- Choisissez la catégorie qui décrit le mieux votre activité.
- Écrivez le nom réel de l’entreprise, sans ajouter de mots-clés.
- Si vous vous déplacez chez vos clients, indiquez une zone desservie au lieu d’une adresse.
- Ajoutez de vraies photos de vos locaux, de votre équipe ou de vos réalisations.

## 2. Garder les mêmes coordonnées partout

Le nom, l’adresse et le téléphone doivent être identiques sur la fiche, sur le site et sur vos réseaux sociaux. Des informations différentes font douter vos clients, et Google aussi.

## 3. Créer une page par service

Une seule page « Nos services » répond mal à des recherches précises. Une page par service peut expliquer ce que vous faites, pour qui, comment cela se passe et les questions fréquentes. Citez votre ville quand c’est utile, sans la répéter à chaque phrase.

## 4. Demander des avis

Après une prestation, envoyez au client le lien direct vers votre fiche. Répondez à chaque avis, même court. N’achetez jamais de faux avis : Google peut les supprimer et pénaliser la fiche.

## 5. Soigner la technique du site

Un site lent ou difficile à lire sur téléphone fait partir les visiteurs. Vérifiez :

- la vitesse de chargement sur mobile ;
- un titre et une description propres à chaque page ;
- le texte alternatif des images ;
- l’envoi du plan du site dans Search Console.

C’est le travail que nous faisons dans notre service [[seo-performance|SEO et performance]].

## 6. Et les assistants IA ?

ChatGPT, Gemini ou Perplexity s’appuient sur des pages web pour répondre. Les mêmes bases comptent : des textes clairs, des faits vérifiables et un site que leurs robots ont le droit de lire.

## Combien de temps faut-il ?

Cela dépend de la concurrence et de l’état de départ. Les premiers effets se mesurent souvent en semaines ou en mois, pas en jours. Personne ne peut garantir la première place. Mesurez vos résultats dans Search Console, puis corrigez page par page.

Vous voulez savoir par où commencer ? [[/contact|Écrivez-nous]].`,
      en: `When someone searches for a service “in Casablanca”, Google often shows a map with a few businesses, then websites. You can work on both.

## 1. Create and verify your Google listing

A Google Business Profile, formerly called Google My Business, is free. It shows your name, opening hours, phone number and reviews on Google and on Maps.

- Choose the category that best describes your business.
- Use the real company name, without adding keywords.
- If you travel to your customers, set a service area instead of an address.
- Add real photos of your premises, your team or your work.

## 2. Keep the same contact details everywhere

The name, address and phone number should match on your listing, your website and your social profiles. Conflicting details make customers hesitate, and Google too.

## 3. Create one page per service

A single “Our services” page answers specific searches poorly. One page per service can explain what you do, for whom, how it works and the common questions. Mention your city where it helps, without repeating it in every sentence.

## 4. Ask for reviews

After a job, send the customer the direct link to your listing. Reply to every review, even a short one. Never buy fake reviews: Google can remove them and penalise the listing.

## 5. Look after the technical side

A site that is slow or hard to read on a phone drives visitors away. Check:

- loading speed on mobile;
- a title and description specific to each page;
- alternative text on images;
- that your sitemap has been submitted in Search Console.

This is what we do in our [[seo-performance|SEO and performance]] service.

## 6. What about AI assistants?

ChatGPT, Gemini and Perplexity rely on web pages to answer. The same basics matter: clear text, facts that can be checked, and a site their robots are allowed to read.

## How long does it take?

It depends on the competition and on your starting point. First effects are often measured in weeks or months, not days. Nobody can guarantee first place. Measure your results in Search Console, then improve page by page.

Want to know where to start? [[/contact|Write to us]].`,
    },
  },
];

const SITE = "https://www.ibistudio.me";
const PAGES: Record<string, L> = {
  "/devis": { fr: "/devis", en: "/en/quote" },
  "/contact": { fr: "/contact", en: "/en/contact" },
  "/projets": { fr: "/realisations", en: "/en/projects" },
};

async function main() {
  const apply = process.argv.includes("--apply");
  const { db, pool, transaction } = scriptDb();
  const { projects, projectTranslations, projectImages, services, posts, postTranslations } = schema;
  let changes = 0;
  const note = (text: string) => {
    changes++;
    console.log(`${apply ? "✔" : "+"} ${text}`);
  };

  /* Projects */
  for (const p of PROJECTS) {
    const [found] = await db.select({ id: projectTranslations.projectId }).from(projectTranslations).where(and(eq(projectTranslations.slug, p.slug), eq(projectTranslations.locale, "fr")));
    if (!found) {
      console.log(`• ${p.slug}: not found, skipped`);
      continue;
    }
    const [rows, images] = await Promise.all([
      db.select().from(projectTranslations).where(eq(projectTranslations.projectId, found.id)),
      db.select().from(projectImages).where(eq(projectImages.projectId, found.id)),
    ]);
    for (const row of rows) {
      const l = row.locale;
      const set = {
        ...(!row.seoTitle ? { seoTitle: p.title[l] } : {}),
        ...(!row.seoDescription ? { seoDescription: p.description[l] } : {}),
        ...(!row.coverAlt || row.coverAlt === ORIGINAL_COVER(p)[l] ? { coverAlt: COVER(p)[l] } : {}),
      };
      if (!Object.keys(set).length) continue;
      if (apply) await db.update(projectTranslations).set(set).where(eq(projectTranslations.id, row.id));
      note(`${p.slug} (${l}): ${Object.values(set).join(" | ")}`);
    }
    for (const img of images) {
      const set = {
        ...(!img.altFr || img.altFr === ORIGINAL_FULL(p).fr ? { altFr: FULL(p).fr } : {}),
        ...(!img.altEn || img.altEn === ORIGINAL_FULL(p).en ? { altEn: FULL(p).en } : {}),
      };
      if (!Object.keys(set).length) continue;
      if (apply) await db.update(projectImages).set(set).where(eq(projectImages.id, img.id));
      note(`${p.slug} (gallery): ${Object.values(set).join(" | ")}`);
    }
  }

  /* Articles */
  const serviceRows = await db.query.services.findMany({ where: eq(services.status, "published"), with: { translations: true } });
  const links = (text: string, l: "fr" | "en") =>
    text.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, target: string, label: string) => {
      const slug = serviceRows.find((s) => s.key === target)?.translations.find((t) => t.locale === l)?.slug;
      const path = PAGES[target]?.[l] ?? (slug ? `${l === "en" ? "/en" : ""}/services/${slug}` : null);
      if (!path) console.log(`! no page for "${target}", kept as plain text`);
      return path ? `[${label}](${SITE}${path})` : label;
    });
  const now = Date.now();
  for (const [i, post] of POSTS.entries()) {
    const taken = await db.select({ slug: postTranslations.slug }).from(postTranslations).where(inArray(postTranslations.slug, [post.slug.fr, post.slug.en]));
    if (taken.length) {
      console.log(`• article ${post.slug.fr}: already present, skipped`);
      continue;
    }
    let coverImage: string | null = null;
    if ("file" in post.cover) coverImage = post.cover.file;
    else {
      const [p] = await db.select({ url: projects.coverImage }).from(projects).innerJoin(projectTranslations, eq(projectTranslations.projectId, projects.id)).where(eq(projectTranslations.slug, post.cover.project));
      coverImage = p?.url ?? null;
    }
    const translations = LOCALES.map((l) => ({
      locale: l, slug: post.slug[l], title: post.title[l], excerpt: post.excerpt[l], content: links(post.content[l], l),
      coverAlt: post.coverAlt[l], seoTitle: post.seoTitle[l], seoDescription: post.seoDescription[l],
    }));
    if (apply) {
      await transaction(async (tx) => {
        const [row] = await tx.insert(posts).values({ coverImage, status: "published", publishedAt: new Date(now - i * 60_000) }).returning({ id: posts.id });
        await tx.insert(postTranslations).values(translations.map((t) => ({ ...t, postId: row.id })));
      });
    }
    note(`article: ${post.title.fr} (/blog/${post.slug.fr}, /en/blog/${post.slug.en})`);
  }

  console.log(apply ? `\n${changes} item(s) written.` : `\nDry run: ${changes} item(s) would be written. Add --apply to write.`);
  await pool.end();
}

main().catch((e) => {
  console.error("✖", e instanceof Error ? e.message : e);
  process.exit(1);
});
