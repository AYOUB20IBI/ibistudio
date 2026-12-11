# IBISTUDIO

Site et back-office du studio digital **IBISTUDIO** — _Créativité. Technologie. Impact._

Application Next.js full-stack (App Router) : site public bilingue FR/EN, formulaires de devis et de contact, tableau de bord d’administration, médiathèque Cloudinary. Conçue pour Vercel.

## Stack

| Domaine | Outils |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript strict |
| Styles / animation | Tailwind CSS v4, GSAP + ScrollTrigger + `@gsap/react` |
| i18n | next-intl (FR par défaut, EN), routes localisées |
| Données | Neon Postgres, Drizzle ORM (migrations SQL versionnées) |
| Auth | Auth.js (Credentials + JWT), bcryptjs |
| Formulaires | React Hook Form + Zod (validation client **et** serveur) |
| Services | Cloudinary (médias), Resend (e-mails), Upstash Redis (rate limiting) |
| Admin | TanStack Table, Recharts, Sonner |

## Prérequis

- Node.js 20.9+ et pnpm
- Une base Neon Postgres, un compte Cloudinary, un compte Resend (domaine d’envoi vérifié) et une base Upstash Redis

## Installation locale

```bash
pnpm install
cp .env.example .env.local   # puis renseigner les valeurs
```

Variables (voir `.env.example`) :

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Chaîne de connexion Neon (pooled, `sslmode=require`) |
| `AUTH_SECRET` | Secret Auth.js (`npx auth secret`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Médiathèque (uploads signés) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Envoi des e-mails transactionnels |
| `CONTACT_EMAIL` | Boîte qui reçoit les demandes (sinon l’e-mail des paramètres) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Limitation de débit |
| `NEXT_PUBLIC_SITE_URL` | URL publique (canonical, sitemap, Open Graph) |

## Base de données

Les migrations sont des fichiers SQL versionnés dans `drizzle/`. Elles ne sont **jamais** lancées automatiquement (ni au démarrage, ni au build).

```bash
pnpm db:generate   # après une modification de src/db/schema → nouvelle migration SQL à relire
pnpm db:migrate    # applique les migrations en attente sur DATABASE_URL
pnpm db:seed       # données de référence : catégories, services, technologies, FAQ, paramètres (idempotent)
pnpm db:studio     # explorateur Drizzle Studio
```

Portfolio réel : `pnpm db:seed:portfolio -- --shots "<dossier captures>" --designs "<dossier les projets>"` importe les sites clients (captures `<clé>-desk.png` / `<clé>-long.png`) et les travaux de design, envoie les images redimensionnées sur Cloudinary et publie les projets (idempotent : un slug existant est ignoré).

Projets d’exemple (facultatif) : `pnpm db:seed:samples` crée des projets **en brouillon**, préfixés `[EXEMPLE]`, pour tester l’affichage. Ils ne sont jamais publiés automatiquement ; `pnpm db:seed:samples --clean` les supprime.

## Compte administrateur

Il n’existe ni inscription publique ni identifiants par défaut. Créez (ou réinitialisez) le compte :

```bash
pnpm admin:create
```

Le script demande e-mail, nom et mot de passe (12 caractères minimum) ou lit `ADMIN_EMAIL`, `ADMIN_NAME` et `ADMIN_PASSWORD`. Connexion ensuite sur `/admin/login`.

## Développement

```bash
pnpm dev          # http://localhost:3000
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint .
pnpm build        # build de production
```

## Structure

```
src/
  app/[locale]/         pages publiques (FR sans préfixe, EN sous /en)
  app/admin/            back-office (login + (panel) protégé)
  app/api/              Auth.js, signature des uploads Cloudinary
  components/           ui, layout, sections, animation, forms, admin
  db/                   client Neon + schéma Drizzle
  i18n/                 routing, navigation, configuration next-intl
  lib/                  validation Zod, SEO, e-mails, rate limit, Cloudinary
  server/               auth, actions serveur, accès aux données (public en cache, admin protégé)
messages/               fr.json, en.json
drizzle/                migrations SQL
scripts/                create-admin, seed, seed-samples
```

## Fonctionnement

- **Contenu bilingue** : projets, services, catégories, FAQ, témoignages et articles ont une traduction FR et EN en base, chacune avec son slug et ses champs SEO. Le sélecteur de langue conserve la page courante ; la langue du navigateur n’impose jamais de redirection.
- **Cache** : les données publiques sont mises en cache (`"use cache"` + tags) et invalidées immédiatement par les actions d’administration.
- **Devis** : formulaire en 5 étapes, validé par Zod côté serveur, protégé par honeypot, limitation de débit et déduplication. La demande est enregistrée avec une référence unique **avant** l’envoi des e-mails : un échec Resend ne perd jamais la demande (l’état d’envoi est visible dans l’admin).
- **Médias** : le navigateur envoie les fichiers directement à Cloudinary avec une signature délivrée par une route authentifiée (`/api/admin/media/sign`) ; aucun gros fichier ne transite par les fonctions Vercel et rien n’est écrit sur le disque. Un média utilisé par un contenu publié ne peut pas être supprimé.
- **Sécurité** : autorisation vérifiée côté serveur dans chaque page, action et route admin ; mots de passe bcrypt ; sessions JWT en cookies HTTP-only ; limitation des tentatives de connexion ; messages d’erreur génériques ; en-têtes de sécurité ; aucun HTML utilisateur interprété (Markdown restreint) ; journal d’activité sans secrets.

## Déploiement sur Vercel

1. Importer le dépôt dans Vercel (framework détecté automatiquement, commande `pnpm build`).
2. Renseigner toutes les variables de `.env.example` (Production et Preview). `NEXT_PUBLIC_SITE_URL` = domaine final.
3. Appliquer les migrations **en étape explicite**, depuis votre poste ou une CI, avec la `DATABASE_URL` de production :
   ```bash
   pnpm db:migrate && pnpm db:seed
   ```
4. Créer le compte administrateur avec `pnpm admin:create` (même `DATABASE_URL`).
5. Resend : vérifier le domaine d’envoi utilisé dans `EMAIL_FROM`.
6. Cloudinary : aucune configuration de preset n’est nécessaire (uploads signés, dossier `ibistudio`).

Le build ne se connecte à aucun service externe obligatoire : sans base accessible, les pages publiques sont générées avec leurs contenus statiques et les sections dynamiques restent vides.
