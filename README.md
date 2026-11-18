# NUBI — Bar · Restaurant · Cotonou

Site vitrine et réservation du NUBI (Togbin, Route des Pêches, Cotonou) : accueil, carte et menu complet, terrasse, boîte, galerie, événements, réservation en ligne, avis, contact, et une console d'administration.

## Stack

- Next.js 16 (App Router), React 19, Tailwind CSS 4
- PostgreSQL via Prisma 7 (client généré dans `src/generated/prisma`)
- Images optimisées par `next/image` (composant `Photo`), envois via Vercel Blob
- Emails de connexion admin via Resend (optionnel en local)

## Démarrer en local

Prérequis : Node.js 20.19+ (22.12+ ou 24 recommandés) et un PostgreSQL 16.

```bash
npm install
cp .env.example .env          # puis renseigner DATABASE_URL et AUTH_SECRET
npx prisma migrate deploy     # applique les migrations
npx prisma generate           # régénère le client Prisma
npm run db:seed               # carte, espaces, galeries, 2 événements, comptes de test
npm run dev                   # http://localhost:3000
```

`docker-compose.yml` fournit un Postgres local (`docker compose up -d`, port 5440).
Le seed refuse d'écrire sur une base distante sauf `SEED_ALLOW_REMOTE=1`.

### Variables d'environnement

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Connexion PostgreSQL |
| `AUTH_SECRET` | Signature des sessions (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_APP_URL` | URL publique du site |
| `RESEND_API_KEY`, `NUBI_EMAIL_FROM` | Envoi des codes de connexion (optionnel en local) |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Compte admin créé par le seed (local seulement) |

## Scripts

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | `prisma generate`, migrations, puis build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | ESLint |
| `npm run db:seed` | Alimente la base locale |
| `npx tsc --noEmit` | Vérification des types |

## Organisation

```
src/app/(app)/      pages publiques (accueil, carte, menu, club, terrasse, book, galerie, blog, contact…)
src/app/(app)/accueil/     sections de la page d'accueil
src/app/(app)/components/  composants partagés (header, footer, hero, réservation rapide…)
src/app/admin/      console d'administration
src/app/api/        routes API (réservations, menu, news, avis, galeries, uploads, auth…)
src/lib/nubi/       contenu et règles du site (horaires, créneaux, carte, images, SEO)
src/lib/            auth, sécurité, validation (zod), emails, uploads
src/components/     composants transverses (Photo)
prisma/             schéma, migrations, seed
public/images/      visuels web (WebP, noms descriptifs)
```

## Contenu à connaître

- **Horaires** : une seule source, `SEMAINE` dans `src/lib/nubi/brand.ts`. L'affichage et les créneaux de réservation (`creneauxPour` dans `reservation.ts`) en dérivent.
- **Carte** : la carte papier est transcrite dans `src/lib/nubi/menu-archive.ts` ; `/carte` en montre une sélection, `/menu` la carte complète. Les prix se modifient dans ce fichier.
- **Images** : un visuel utilisé = un fichier dans `public/images/`, déclaré dans `src/lib/nubi/images.ts`. Nom en minuscules qui décrit l'image (`terrasse-lounge.webp`). Toujours afficher avec `Photo` et un `alt` descriptif.
- **Couleurs** : jetons Tailwind définis dans `src/app/globals.css` (`@theme`) : `brun`, `brun-clair`, `sable`, `violet-vif`, etc. Pas de couleur en dur dans les composants.
- **Composants clients** : `"use client"` seulement là où il y a des hooks ou des gestionnaires d'événements. La réservation rapide est chargée à part (`reservation-rapide-lazy.tsx`).
- **Accessibilité** : le tiroir de navigation et le panneau de réservation rapide piègent le focus clavier (`src/lib/use-focus-trap.ts`).

## Conventions de code

- Commentaires courts, un par fonctionnalité (`/* Header */`), jamais d'historique de décisions dans le code.
- `npx tsc --noEmit` et `npm run lint` doivent passer avant de pousser.
- Les migrations Prisma ne se modifient jamais après coup : en ajouter une nouvelle.
