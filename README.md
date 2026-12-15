# 7 Heavens — site vitrine

Site vitrine du restaurant **7 Heavens** (Oran). Site **100 % statique** : pas de backend, pas de base de données. Les réservations et les messages de contact partent sur WhatsApp.

- **Stack** : React 18, Vite 5, Tailwind CSS 3, TypeScript (strict), framer-motion
- **Hébergement** : Netlify, déploiement automatique à chaque push sur `main`
- **URL canonique** : https://7-heavens.netlify.app (projet Netlify `7-heavens`)

## ⚠️ À ne jamais casser

- **La route `/menu`** est encodée dans le QR code imprimé dans le restaurant (`https://7-heavens.netlify.app/menu`). Ne jamais la renommer ni la supprimer.
- **La redirection SPA** de `netlify.toml` (`/*` → `/index.html`, statut 200) : sans elle, `/menu` renvoie une 404 quand on y arrive par le QR.
- **Les projets Netlify** liés à ce dépôt (`7-heavens`, `7heavens`, `7heave`) : ne pas les supprimer ni les renommer.

## Lancer le projet

```sh
npm install
npm run dev      # http://localhost:8080
npm run lint     # ESLint
npm run build    # build de production dans dist/
npm run preview  # sert dist/ en local
```

## Workflow

1. Travailler sur une branche (ex. `refonte`), **jamais directement sur `main`**.
2. Avant chaque commit : `npm run lint && npm run build`.
3. Ouvrir une PR vers `main` : Netlify crée un *Deploy Preview*.
4. Vérifier `/menu` sur le preview, depuis un vrai téléphone.
5. Merger dans `main` uniquement après validation.

## Modifier le contenu

| Quoi | Où |
|---|---|
| Plats, descriptions, prix, catégories | `src/data/menu.ts` |
| Téléphone, WhatsApp, email, adresse, horaires, réseaux sociaux, URL du site | `src/config/site.ts` |
| Toutes les photos | dossier `photos/` (voir ci-dessous) |
| Titre et description de chaque page (onglet, résultats Google) | `src/config/seo.ts` |
| Image d'aperçu des partages (WhatsApp, Facebook) et icônes | `public/og-image.jpg` (1200 × 630), `public/favicon.ico`, `public/apple-touch-icon.png`, `public/icon-192.png` |

Rien d'autre à toucher pour mettre à jour le contenu. Les créneaux de la page Réservation sont calculés depuis les horaires de `site.ts` (toutes les 30 min, dernier créneau 1 h avant la fermeture). Les prix sont des nombres en dinars (`1500` s'affiche « 1500 DA »). `index.html` (balises meta) reprend aussi le téléphone et l'adresse de `site.ts` au moment du build. Le sitemap (`sitemap.xml`) et les données pour Google (JSON-LD : restaurant, horaires, carte et prix) sont générés au build depuis `site.ts`, `seo.ts` et `menu.ts` : rien à mettre à jour à la main. Une nouvelle page s'ajoute dans `seo.ts` (et dans `src/config/routes.ts` si elle est chargée à la demande).

## Ajouter ou remplacer une photo

Il suffit de déposer le fichier dans le bon dossier. **Il n'y a aucune commande de conversion à lancer** : `npm run dev` et `npm run build` (donc Netlify aussi) redressent la photo et la convertissent en WebP 800 et 1200 px.

- Formats acceptés : **JPG, PNG, WebP**. Pas de HEIC (iPhone) : exporter la photo en JPG d'abord.
- Taille conseillée : au moins **1200 px de large**. Une photo plus petite fonctionne, elle n'est jamais agrandie.
- Garder l'original tel quel, sans le compresser. Au-delà de 10 Mo, le réduire un peu pour ne pas alourdir le dépôt git.

### Photo d'une catégorie du menu : `photos/menu/`

Le nom du fichier est l'`id` de la catégorie dans `src/data/menu.ts` :

| Catégorie | Nom du fichier |
|---|---|
| Plats | `plats` |
| Pâtes | `pates` |
| Entrées | `entrees` |
| Bruschetta | `bruschetta` |
| Raviolis | `raviolis` |
| Risotto | `risotto` |
| Sandwich | `sandwich` |
| Burger | `burger` |
| Boissons Chaudes | `boissons-chaudes` |
| Boissons Fraîches | `boissons-fraiches` |

**Remplacer** la photo des burgers, par exemple :

1. Supprimer l'ancienne : `photos/menu/burger.webp`.
2. Déposer la nouvelle sous le nom `burger`, avec son extension : `photos/menu/burger.jpg`.
3. Vérifier le cadrage avec `npm run dev`, sur `/menu`. Sandwich, Burger et les deux Boissons affichent la photo entière, avec des bandes sombres autour. Pour une vraie photo qui doit remplir le cadre, supprimer la ligne `imageFit: "contain"` de la catégorie dans `src/data/menu.ts`.

**Ajouter** une photo à une nouvelle catégorie : même chose, avec l'`id` choisi dans `menu.ts`. Une catégorie sans photo s'affiche normalement, sans image.

### Photo de la galerie : `photos/galerie/`

1. Déposer la photo dans `photos/galerie/plats/` (filtre « Plats ») ou `photos/galerie/ambiance/` (filtre « Ambiance »). Elle apparaît aussi dans « Tout Voir ».
2. Lui donner un nom parlant, avec des tirets : `risotto-aux-cèpes.jpg` devient la légende « Risotto Aux Cèpes » (au survol, sur ordinateur) et le texte lu par les lecteurs d'écran. Les noms automatiques (`IMG_1234`, `WhatsApp Image…`) marchent, mais sans légende.
3. Pour la placer en tête de « Tout Voir », commencer le nom par un numéro à deux chiffres : `01-risotto-aux-cèpes.jpg`. Les photos sans numéro viennent ensuite, dans un ordre mélangé à chaque visite.

**Remplacer** : supprimer l'ancienne, déposer la nouvelle. **Retirer** : supprimer le fichier. La galerie et le menu sont indépendants : changer une photo du menu ne change pas la galerie.

### Photos fixes du site : `photos/site/`

Même principe que le menu, mais ces 7 photos sont obligatoires : `accueil`, `menu`, `reservation`, `galerie`, `contact` (en-tête de chaque page), `histoire` et `invitation` (sections « Notre histoire » et « Réservez votre table » de l'accueil).

### Mettre en ligne

```
npm run build
git add -A photos src/data/menu.ts
git commit -m "Nouvelles photos"
git push
```

Puis suivre le [workflow](#workflow) : vérifier sur le deploy preview avant de merger.

**Si le build s'arrête avec un message `[photos]`**, il dit quel fichier pose problème et quoi faire : nom inconnu, deux photos pour la même catégorie, format refusé, mauvais dossier. Le site en ligne n'est pas touché tant que le build échoue.

## Structure

```
photos/            Photos originales : menu, galerie, site (source unique)
plugins/photos.ts  Conversion automatique des photos en WebP 800 et 1200 px
src/
  data/menu.ts     La carte (source unique)
  config/site.ts   Les infos du restaurant (source unique)
  config/photos.ts Liste des photos fixes (photos/site)
  lib/whatsapp.ts  Liens WhatsApp (bouton flottant, réservation, contact)
  pages/           Une page par route (Index, Menu, Reservation, Galerie, Contact, NotFound)
  components/      Sections et éléments partagés (Navbar, Footer, Hero…)
  components/ui    Composants de base (button, calendar, toast)
  hooks/           use-toast
  assets/          Logo
public/            Fichiers servis tels quels (favicon, robots.txt)
```

L'audit complet du projet et le plan de refonte sont dans [AUDIT.md](AUDIT.md).
