/**
 * Imports the studio's REAL portfolio: client websites (screenshots) and design work.
 *
 *   pnpm db:seed:portfolio -- --shots "<dir>" --designs "<dir>"
 *
 *   --shots    folder with <key>-desk.png (1600×1000) and <key>-long.png (full page) screenshots
 *   --designs  the "les projets" folder (Flayer, Habillage, MENU, post, poste social media)
 *
 * Images are resized locally (sharp, max 2400 px, JPEG), uploaded to Cloudinary
 * (folder ibistudio/portfolio), registered in the media library, then attached to
 * PUBLISHED projects. Idempotent: a project whose French slug exists is skipped.
 */
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { eq, inArray } from "drizzle-orm";
import { scriptDb, schema } from "./db";

// sharp ships with Next.js; resolve it from there instead of adding a dependency.
type SharpInstance = {
  rotate(): SharpInstance;
  resize(o: { width?: number; height?: number; fit?: string; withoutEnlargement?: boolean }): SharpInstance;
  flatten(o: { background: string }): SharpInstance;
  jpeg(o: { quality: number; mozjpeg?: boolean }): SharpInstance;
  composite(layers: { input: Buffer; left: number; top: number }[]): SharpInstance;
  toBuffer(): Promise<Buffer>;
  metadata(): Promise<{ width?: number; height?: number }>;
};
type Sharp = (input?: string | Buffer | { create: { width: number; height: number; channels: 3; background: string } }) => SharpInstance;
const sharp = createRequire(require.resolve("next/package.json"))("sharp") as Sharp;

type L = { fr: string; en: string };
type Entry = {
  key: string;
  slug: L;
  title: L;
  excerpt: L;
  description: L;
  client: string;
  url?: string;
  category: string;
  service: string;
  techs: string[];
  featured?: boolean;
  /** Website: screenshots from --shots. Design: files relative to --designs (first = cover). */
  images: { kind: "site" } | { kind: "design"; files: string[]; collage?: number };
};

const WP = ["WordPress", "Elementor"];
const WOO = ["WordPress", "WooCommerce", "Elementor"];

const site = (
  key: string,
  client: string,
  url: string,
  category: "site-web" | "e-commerce",
  slug: L,
  title: L,
  excerpt: L,
  bullets: L,
  featured = false,
): Entry => ({
  key,
  client,
  url,
  category,
  service: category === "e-commerce" ? "e-commerce" : "sites-web",
  techs: category === "e-commerce" ? WOO : WP,
  featured,
  slug,
  title,
  excerpt,
  description: {
    fr: `## Le projet\n${excerpt.fr}\n\n## Notre intervention\n${bullets.fr}\n\nSite en ligne : [${url.replace(/^https?:\/\//, "").replace(/\/$/, "")}](${url})`,
    en: `## The project\n${excerpt.en}\n\n## What we did\n${bullets.en}\n\nLive website: [${url.replace(/^https?:\/\//, "").replace(/\/$/, "")}](${url})`,
  },
  images: { kind: "site" },
});

const SHOP_BULLETS: L = {
  fr: "- Conception de l’interface et de l’identité de la boutique\n- Catalogue produits, catégories et fiches détaillées\n- Panier, commande et livraison configurés avec WooCommerce\n- Version mobile soignée et optimisation SEO de base",
  en: "- Store interface and visual design\n- Product catalogue, categories and detailed product pages\n- Cart, checkout and delivery configured with WooCommerce\n- Polished mobile version and core SEO optimisation",
};
const SITE_BULLETS: L = {
  fr: "- Architecture des pages et rédaction de la structure\n- Design sur mesure fidèle à l’image de la marque\n- Intégration WordPress / Elementor, administrable par le client\n- Version mobile, formulaires de contact et SEO de base",
  en: "- Page architecture and content structure\n- Custom design true to the brand\n- WordPress / Elementor build the client can manage\n- Mobile version, contact forms and core SEO",
};

const ENTRIES: Entry[] = [
  site("chateau", "Château de Villers-Bocage", "https://chateauvillersbocage.com/", "site-web",
    { fr: "chateau-de-villers-bocage", en: "chateau-de-villers-bocage-website" },
    { fr: "Château de Villers-Bocage", en: "Château de Villers-Bocage" },
    { fr: "Site de location d’un château en Normandie : séjours, mariages, événements privés et professionnels, galerie et réservation.", en: "Website for a château available for hire in Normandy: stays, weddings, private and corporate events, gallery and booking." },
    SITE_BULLETS, true),
  site("mourena", "Mourena", "https://mourena.com/", "e-commerce",
    { fr: "mourena-boutique-en-ligne", en: "mourena-online-store" },
    { fr: "Mourena — montres connectées & audio", en: "Mourena — smartwatches & audio" },
    { fr: "Boutique en ligne de montres connectées, écouteurs, casques et enceintes Bluetooth, avec livraison partout au Maroc.", en: "Online store for smartwatches, earbuds, headphones and Bluetooth speakers, delivering across Morocco." },
    SHOP_BULLETS, true),
  site("maisondedith", "La Maison d’Édith", "https://lamaisondedith.fr/", "site-web",
    { fr: "la-maison-d-edith-wedding-planner", en: "la-maison-d-edith-wedding-planner-website" },
    { fr: "La Maison d’Édith — wedding planner", en: "La Maison d’Édith — wedding planner" },
    { fr: "Site vitrine d’une wedding planner : offres d’accompagnement, décoration, galerie et prise de contact.", en: "Showcase website for a wedding planner: planning packages, decoration, gallery and contact." },
    SITE_BULLETS, true),
  site("oramedex", "Oramedex", "https://oramedex.com/", "e-commerce",
    { fr: "oramedex-materiel-medical", en: "oramedex-medical-equipment" },
    { fr: "Oramedex — matériel médical", en: "Oramedex — medical equipment" },
    { fr: "Boutique de matériel médical, appareils de diagnostic, consommables et parapharmacie, livrée partout au Maroc.", en: "Store for medical equipment, diagnostic devices, consumables and pharmacy products, delivered across Morocco." },
    SHOP_BULLETS, true),
  site("zenith", "Zénith World Trade", "https://zenith-world-trade.com/", "site-web",
    { fr: "zenith-world-trade", en: "zenith-world-trade-website" },
    { fr: "Zénith World Trade — import-export", en: "Zénith World Trade — import-export" },
    { fr: "Site d’une société d’import-export et de logistique internationale basée à Casablanca : fret maritime, aérien, terrestre et dédouanement.", en: "Website for a Casablanca-based import-export and international logistics company: sea, air and road freight, customs clearance." },
    SITE_BULLETS, true),
  site("mjd", "MJD Advisory", "https://mjd-advisory.com/", "site-web",
    { fr: "mjd-advisory", en: "mjd-advisory-website" },
    { fr: "MJD Advisory — conseil international", en: "MJD Advisory — international consulting" },
    { fr: "Site d’un cabinet de conseil en stratégie, diplomatie et développement durable, actif en Afrique, en Asie et au Moyen-Orient.", en: "Website for a strategy, diplomacy and sustainability consulting firm working across Africa, Asia and the Middle East." },
    SITE_BULLETS),
  site("digivam", "Digivam", "https://digivam.ma/", "site-web",
    { fr: "digivam-agence-digitale", en: "digivam-digital-agency" },
    { fr: "Digivam — agence digitale", en: "Digivam — digital agency" },
    { fr: "Site d’une agence de transformation digitale au Maroc : services de stratégie, de design et de développement.", en: "Website for a Moroccan digital transformation agency: strategy, design and development services." },
    SITE_BULLETS),
  site("sparksup", "SparksUp Formation", "https://sparksup.fr/", "site-web",
    { fr: "sparksup-formation", en: "sparksup-training" },
    { fr: "SparksUp — formation en alternance", en: "SparksUp — work-study training" },
    { fr: "Site d’un organisme de formation parisien qui connecte étudiants et entreprises autour de parcours certifiants en alternance.", en: "Website for a Paris training provider connecting students and companies through certified work-study programmes." },
    SITE_BULLETS),
  site("paralik", "Para lik", "https://para-lik.com/accueil/", "e-commerce",
    { fr: "para-lik-parapharmacie", en: "para-lik-online-pharmacy" },
    { fr: "Para lik — parapharmacie en ligne", en: "Para lik — online parapharmacy" },
    { fr: "Parapharmacie en ligne : produits de santé, beauté et bien-être à prix compétitifs.", en: "Online parapharmacy: health, beauty and wellness products at competitive prices." },
    SHOP_BULLETS),
  site("mzoda", "MZODA", "https://mzoda.com/", "e-commerce",
    { fr: "mzoda-parapharmacie", en: "mzoda-parapharmacy" },
    { fr: "MZODA — parapharmacie", en: "MZODA — parapharmacy" },
    { fr: "Boutique de parapharmacie au Maroc : produits médicaux, soins, hygiène et protection.", en: "Moroccan parapharmacy store: medical products, skincare, hygiene and protection." },
    SHOP_BULLETS),
  site("mupa", "MUPA Maroc", "https://mupamaroc.com/", "e-commerce",
    { fr: "mupa-maroc-chaussures", en: "mupa-maroc-shoes" },
    { fr: "MUPA Maroc — chaussures femme", en: "MUPA Maroc — women’s shoes" },
    { fr: "Boutique de chaussures femme turques haut de gamme, livrées partout au Maroc.", en: "Store for premium Turkish women’s shoes, delivered across Morocco." },
    SHOP_BULLETS),
  site("aaz", "2aaz Gamer", "https://2aaz-gamer.fr/", "e-commerce",
    { fr: "2aaz-gamer-boutique-gaming", en: "2aaz-gamer-gaming-store" },
    { fr: "2aaz Gamer — boutique gaming", en: "2aaz Gamer — gaming store" },
    { fr: "Boutique en ligne pour les passionnés de jeux vidéo : claviers, souris, tapis, écrans et accessoires.", en: "Online store for gamers: keyboards, mice, mouse pads, monitors and accessories." },
    SHOP_BULLETS),
  site("luxurypool", "Luxury Pool", "https://luxury-pool.com/", "e-commerce",
    { fr: "luxury-pool-piscines", en: "luxury-pool-pools" },
    { fr: "Luxury Pool — piscines haut de gamme", en: "Luxury Pool — premium pools" },
    { fr: "Site de services haut de gamme pour piscines, avec boutique de matériel et d’accessoires.", en: "Premium pool services website with an equipment and accessories store." },
    SHOP_BULLETS),

  /* ───────────── Design ───────────── */
  {
    key: "copyhome",
    client: "Copy Home",
    category: "impression-numerique",
    service: "impression-numerique",
    techs: ["Photoshop", "Illustrator"],
    featured: false,
    slug: { fr: "copy-home-supports-imprimes", en: "copy-home-printed-materials" },
    title: { fr: "Copy Home — supports imprimés", en: "Copy Home — printed materials" },
    excerpt: { fr: "Flyers de rentrée scolaire, habillage de façade et kakémonos pour une papeterie-imprimerie.", en: "Back-to-school flyers, shopfront signage and roll-up banners for a stationery and print shop." },
    description: {
      fr: "## Le projet\nUne série de supports imprimés pour Copy Home, papeterie et imprimerie : flyers de rentrée scolaire, présentation des services d’impression, habillage de la façade et visuels grand format.\n\n## Notre intervention\n- Direction artistique noir / orange cohérente sur tous les supports\n- Mise en page des offres et des produits\n- Fichiers prêts pour l’impression grand format",
      en: "## The project\nA set of printed materials for Copy Home, a stationery and print shop: back-to-school flyers, print services presentation, shopfront signage and large-format visuals.\n\n## What we did\n- Consistent black / orange art direction across every piece\n- Layout of offers and products\n- Print-ready large-format files",
    },
    images: { kind: "design", collage: 3, files: ["Flayer/copy home flyer_Plan de travail 1.jpg", "Flayer/copy home flyer_Plan de travail 1 copy.jpg", "Habillage/face-imprimée.jpg", "Habillage/bibliothèque.jpg"] },
  },
  {
    key: "easydeutsch",
    client: "Easy Deutsch Academy",
    category: "impression-numerique",
    service: "impression-numerique",
    techs: ["Photoshop", "Illustrator"],
    slug: { fr: "easy-deutsch-academy-affiche-et-bache", en: "easy-deutsch-academy-poster-and-banner" },
    title: { fr: "Easy Deutsch Academy — affiche & bâche", en: "Easy Deutsch Academy — poster & banner" },
    excerpt: { fr: "Affiche et bâche grand format (200 × 69 cm) pour un centre de langues et de soutien scolaire.", en: "Poster and large-format banner (200 × 69 cm) for a language and tutoring school." },
    description: {
      fr: "## Le projet\nCommunication imprimée pour Easy Deutsch Academy, centre de langues et de soutien scolaire : affiche 70 × 45 cm et bâche de façade 200 × 69 cm.\n\n## Notre intervention\n- Visuels bilingues arabe / français\n- Mise en avant des langues enseignées et du contact WhatsApp\n- Fichiers d’impression grand format",
      en: "## The project\nPrinted communication for Easy Deutsch Academy, a language and tutoring school: 70 × 45 cm poster and 200 × 69 cm shopfront banner.\n\n## What we did\n- Arabic / French visuals\n- Highlighting the languages taught and the WhatsApp contact\n- Large-format print files",
    },
    images: { kind: "design", files: ["Habillage/Easy_Deutsch_Academy_200x69cm_print.jpg", "Habillage/affiche-70x45.jpg"] },
  },
  {
    key: "menus",
    client: "Cafés et restaurants",
    category: "design-graphique",
    service: "design-graphique",
    techs: ["Photoshop", "Illustrator"],
    featured: false,
    slug: { fr: "menus-cafes-et-restaurants", en: "cafe-and-restaurant-menus" },
    title: { fr: "Menus de cafés et restaurants", en: "Café & restaurant menus" },
    excerpt: { fr: "Conception de menus imprimés pour plusieurs cafés, dont le Café Ourika et Sports Man : boissons, petits-déjeuners et formules.", en: "Printed menus for several cafés, including Café Ourika and Sports Man: drinks, breakfasts and set menus." },
    description: {
      fr: "## Le projet\nUne série de menus pour des cafés et restaurants, en français et en arabe.\n\n## Notre intervention\n- Création de l’univers graphique de chaque établissement\n- Organisation claire des rubriques et des prix\n- Menus pliants et cartes recto-verso prêts à imprimer",
      en: "## The project\nA series of menus for cafés and restaurants, in French and Arabic.\n\n## What we did\n- A visual world for each venue\n- Clear organisation of sections and prices\n- Folded menus and double-sided cards, print-ready",
    },
    images: {
      kind: "design",
      collage: 3,
      files: ["MENU/Sans titre - 1-01.jpg", "MENU/cafe new-01.jpg", "MENU/IMG-20260310-WA0015.jpg.jpeg", "MENU/Sans titre - 1-02.jpg", "MENU/cafe new-02.jpg", "MENU/cafeeee.jpg", "MENU/IMG-20260310-WA0016.jpg.jpeg", "MENU/ourika.png"],
    },
  },
  {
    key: "flyers",
    client: "Divers clients",
    category: "design-graphique",
    service: "design-graphique",
    techs: ["Photoshop", "Illustrator"],
    slug: { fr: "flyers-et-catalogues", en: "flyers-and-catalogues" },
    title: { fr: "Flyers et catalogues", en: "Flyers & catalogues" },
    excerpt: { fr: "Flyers et catalogue produits pour une agence de voyage, un restaurant et une société d’emballage (BSOG Trading).", en: "Flyers and a product catalogue for a travel agency, a restaurant and a packaging company (BSOG Trading)." },
    description: {
      fr: "## Le projet\nDes supports promotionnels imprimés et diffusés sur les réseaux sociaux.\n\n## Notre intervention\n- Flyer d’offres de voyage en arabe\n- Flyer menu de restaurant\n- Catalogue recto-verso de produits d’emballage avec prix",
      en: "## The project\nPromotional pieces for print and social media.\n\n## What we did\n- Arabic travel offers flyer\n- Restaurant menu flyer\n- Double-sided packaging products catalogue with prices",
    },
    images: { kind: "design", collage: 3, files: ["Flayer/1.jpg", "Flayer/Flayer.jpg", "Flayer/WhatsApp Image 2026-04-20 at 18.58.44.jpeg", "Flayer/WhatsApp Image 2026-04-20 at 18.58.48.jpeg"] },
  },
  {
    key: "saiss",
    client: "Saïss",
    category: "design-graphique",
    service: "design-graphique",
    techs: ["Photoshop"],
    featured: false,
    slug: { fr: "saiss-campagne-reseaux-sociaux", en: "saiss-social-media-campaign" },
    title: { fr: "Saïss — campagne réseaux sociaux", en: "Saïss — social media campaign" },
    excerpt: { fr: "Série de visuels sportifs pour une marque d’eau minérale : fraîcheur, performance et dépassement de soi.", en: "A series of sport-themed visuals for a mineral water brand: freshness, performance and pushing limits." },
    description: {
      fr: "## Le projet\nUne campagne de publications pour les réseaux sociaux autour du sport et de l’hydratation.\n\n## Notre intervention\n- Concept et accroches en français\n- Retouche et composition photo\n- Déclinaisons au format publication",
      en: "## The project\nA social media campaign around sport and hydration.\n\n## What we did\n- Concept and French taglines\n- Photo retouching and composition\n- Post-format variations",
    },
    images: { kind: "design", collage: 3, files: ["poste social media/Plan de travail 2.png", "poste social media/Plan de travail 1.jpg", "poste social media/Plan de travail 3.png", "poste social media/Plan de travail 4.png"] },
  },
  {
    key: "food",
    client: "Restaurants et cafés",
    category: "design-graphique",
    service: "design-graphique",
    techs: ["Photoshop"],
    slug: { fr: "publications-restauration", en: "food-social-media-posts" },
    title: { fr: "Publications réseaux sociaux — restauration", en: "Social media posts — food & drinks" },
    excerpt: { fr: "Visuels promotionnels pour fast-foods, pizzerias, glaciers et cafés : burgers, pizzas, glaces, jus et cafés.", en: "Promotional visuals for fast-food outlets, pizzerias, ice-cream shops and cafés." },
    description: {
      fr: "## Le projet\nDes publications pour mettre en avant les produits et les offres de restaurants et cafés.\n\n## Notre intervention\n- Compositions produits colorées et appétissantes\n- Mise en avant des prix et promotions\n- Formats adaptés à Instagram et Facebook",
      en: "## The project\nPosts showcasing products and offers for restaurants and cafés.\n\n## What we did\n- Colourful, appetising product compositions\n- Prices and promotions highlighted\n- Formats for Instagram and Facebook",
    },
    images: {
      kind: "design",
      collage: 3,
      files: [
        "poste social media/BUrgar.jpg",
        "poste social media/PIZZA 12 copie.jpg",
        "poste social media/CAFE2.jpg",
        "poste social media/cafeee.jpg",
        "poste social media/Chikeng.jpg",
        "poste social media/frech.png",
        "poste social media/pizza2028.avif",
        "poste social media/WhatsApp Image 2026-03-03 at 10.11.55.jpeg",
        "poste social media/WhatsApp Image 2026-03-03 at 10.11.55 (1).jpeg",
        "poste social media/WhatsApp Image 2026-03-03 at 10.11.56.jpeg",
        "poste social media/WhatsApp Image 2026-03-03 at 10.11.56 (1).jpeg",
        "poste social media/WhatsApp Image 2026-03-03 at 10.11.57.jpeg",
        "poste social media/WhatsApp Image 2026-03-03 at 10.11.57 (1).jpeg",
      ],
    },
  },
  {
    key: "business",
    client: "Entreprises et services",
    category: "design-graphique",
    service: "design-graphique",
    techs: ["Photoshop", "Illustrator"],
    slug: { fr: "publications-entreprises-et-services", en: "business-social-media-posts" },
    title: { fr: "Publications réseaux sociaux — entreprises", en: "Social media posts — businesses" },
    excerpt: { fr: "Visuels pour des entreprises de services : santé, voyage, livraison, distribution, formation et marketing digital.", en: "Visuals for service businesses: healthcare, travel, delivery, distribution, training and digital marketing." },
    description: {
      fr: "## Le projet\nDes publications professionnelles pour présenter les services de plusieurs entreprises.\n\n## Notre intervention\n- Mises en page claires centrées sur le message\n- Respect des couleurs de chaque marque\n- Versions en français, en anglais et en arabe",
      en: "## The project\nProfessional posts presenting the services of several businesses.\n\n## What we did\n- Clear, message-first layouts\n- Each brand’s colours respected\n- French, English and Arabic versions",
    },
    images: {
      kind: "design",
      collage: 3,
      files: [
        "post/post A1.jpg",
        "post/roxadistribution.png",
        "poste social media/Plan de travail 1@4x.png",
        "post/ATLAS AIRWAYS.png",
        "post/POST TABIB 3.jpg",
        "post/CREATIVE.png",
        "post/DIGITAL MARKETING.png",
        "post/E-COMMERCE STRATEGIES .png",
        "post/Marketing 2025.png",
        "poste social media/awani.jpg",
        "poste social media/habillage pro vikolab.jpg",
        "poste social media/l'Angliche.png",
      ],
    },
  },
];

/* ───────────── Image pipeline ───────────── */

async function toJpeg(file: string, maxW = 2400, maxH = 4000) {
  return sharp(file).rotate().resize({ width: maxW, height: maxH, fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

/** 1600×1000 cover: first N images side by side on a light background. */
async function collage(files: string[], n: number) {
  const W = 1600;
  const H = 1000;
  const pad = 56;
  const gap = 32;
  const picks = files.slice(0, n);
  const cellW = Math.floor((W - pad * 2 - gap * (picks.length - 1)) / picks.length);
  const cellH = H - pad * 2;
  const layers = await Promise.all(
    picks.map(async (f, i) => {
      const buf = await sharp(f).rotate().resize({ width: cellW, height: cellH, fit: "inside" }).flatten({ background: "#ffffff" }).toBuffer();
      const meta = await sharp(buf).metadata();
      return { input: buf, left: pad + i * (cellW + gap) + Math.floor((cellW - (meta.width ?? cellW)) / 2), top: pad + Math.floor((cellH - (meta.height ?? cellH)) / 2) };
    }),
  );
  return sharp({ create: { width: W, height: H, channels: 3, background: "#F5F5F5" } }).composite(layers).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

function upload(buf: Buffer, publicId: string) {
  return new Promise<{ public_id: string; secure_url: string; bytes: number; width: number; height: number; format: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ public_id: publicId, folder: "ibistudio/portfolio", overwrite: true, resource_type: "image" }, (err, res) => (err || !res ? reject(err ?? new Error("upload failed")) : resolve(res)))
      .end(buf);
  });
}

function arg(name: string) {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function main() {
  const shots = arg("--shots");
  const designs = arg("--designs");
  if (!shots || !designs) throw new Error('Usage: pnpm db:seed:portfolio -- --shots "<dir>" --designs "<dir>"');
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) throw new Error("CLOUDINARY_* variables are missing.");
  cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });

  const { db, pool, transaction } = scriptDb();
  const existing = await db
    .select({ slug: schema.projectTranslations.slug })
    .from(schema.projectTranslations)
    .where(inArray(schema.projectTranslations.slug, ENTRIES.map((e) => e.slug.fr)));
  const cats = await db.query.categories.findMany();
  const svcs = await db.query.services.findMany();
  const techRows = await db.query.technologies.findMany();
  const [admin] = await db.select({ id: schema.users.id }).from(schema.users).limit(1);

  for (const [index, e] of ENTRIES.entries()) {
    if (existing.some((x) => x.slug === e.slug.fr)) {
      console.log(`• ${e.title.fr} — already imported`);
      continue;
    }

    // 1. Build image buffers
    const bufs: { buf: Buffer; name: string }[] = [];
    if (e.images.kind === "site") {
      const desk = path.join(shots, `${e.key}-desk.png`);
      const long = path.join(shots, `${e.key}-long.png`);
      if (!existsSync(desk)) throw new Error(`Missing screenshot ${desk}`);
      bufs.push({ buf: await toJpeg(desk, 1600, 1000), name: "accueil" });
      if (existsSync(long)) bufs.push({ buf: await toJpeg(long, 1440, 3200), name: "page-complete" });
    } else {
      const files = e.images.files.map((f) => path.join(designs, f));
      for (const f of files) if (!existsSync(f)) throw new Error(`Missing file ${f}`);
      if (e.images.collage) bufs.push({ buf: await collage(files, e.images.collage), name: "couverture" });
      for (const f of files) bufs.push({ buf: await toJpeg(f), name: path.parse(f).name });
    }

    // 2. Upload + media library
    const media: { id: string; url: string }[] = [];
    for (const [i, b] of bufs.entries()) {
      const res = await upload(b.buf, `${e.slug.en}-${String(i + 1).padStart(2, "0")}`);
      const altFr = i === 0 ? e.title.fr : `${e.title.fr} — visuel ${i + 1}`;
      const altEn = i === 0 ? e.title.en : `${e.title.en} — visual ${i + 1}`;
      const [row] = await db
        .insert(schema.media)
        .values({
          source: "cloudinary",
          kind: "image",
          publicId: res.public_id,
          url: res.secure_url,
          format: res.format,
          bytes: res.bytes,
          width: res.width,
          height: res.height,
          originalFilename: `${b.name}.jpg`.slice(0, 255),
          altFr,
          altEn,
          createdById: admin?.id ?? null,
        })
        .onConflictDoUpdate({ target: schema.media.publicId, set: { url: res.secure_url, bytes: res.bytes, width: res.width, height: res.height } })
        .returning({ id: schema.media.id, url: schema.media.url });
      media.push(row);
    }

    // 3. Project (transaction)
    await transaction(async (tx) => {
      const [proj] = await tx
        .insert(schema.projects)
        .values({
          categoryId: cats.find((c) => c.key === e.category)?.id ?? null,
          serviceId: svcs.find((s) => s.key === e.service)?.id ?? null,
          coverImage: media[0].url,
          clientName: e.client,
          websiteUrl: e.url ?? null,
          featured: e.featured ?? false,
          status: "published",
          sortOrder: index,
          publishedAt: new Date(),
        })
        .returning({ id: schema.projects.id });
      await tx.insert(schema.projectTranslations).values(
        (["fr", "en"] as const).map((l) => ({
          projectId: proj.id,
          locale: l,
          slug: e.slug[l],
          title: e.title[l],
          excerpt: e.excerpt[l],
          description: e.description[l],
          coverAlt: e.images.kind === "site" ? `${l === "fr" ? "Page d’accueil du site" : "Homepage of"} ${e.client}` : e.title[l],
        })),
      );
      const gallery = media.slice(1);
      if (gallery.length) {
        await tx.insert(schema.projectImages).values(
          gallery.map((m, i) => ({
            projectId: proj.id,
            mediaId: m.id,
            url: m.url,
            altFr: e.images.kind === "site" ? `Site ${e.client} — page complète` : `${e.title.fr} — visuel ${i + 2}`,
            altEn: e.images.kind === "site" ? `${e.client} website — full page` : `${e.title.en} — visual ${i + 2}`,
            sortOrder: i,
          })),
        );
      }
      const techIds: string[] = [];
      for (const name of e.techs) {
        let t = techRows.find((r) => r.name.toLowerCase() === name.toLowerCase());
        if (!t) {
          const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const [created] = await tx.insert(schema.technologies).values({ name, slug }).onConflictDoNothing().returning();
          t = created ?? (await tx.query.technologies.findFirst({ where: eq(schema.technologies.slug, slug) }));
          if (t) techRows.push(t);
        }
        if (t) techIds.push(t.id);
      }
      if (techIds.length) await tx.insert(schema.projectTechnologies).values(techIds.map((technologyId) => ({ projectId: proj.id, technologyId }))).onConflictDoNothing();
    });
    console.log(`✔ ${e.title.fr} (${media.length} image${media.length > 1 ? "s" : ""})`);
  }
  await pool.end();
}

main().catch((e) => {
  let cur: unknown = e;
  while (cur) {
    const err = cur as { message?: string; cause?: unknown; error?: { message?: string } };
    console.error("✖", (err.message ?? err.error?.message ?? JSON.stringify(cur)).split("\nparams:")[0]);
    cur = err.cause;
  }
  process.exit(1);
});
