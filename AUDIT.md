# Audit complet — Site vitrine 7 Heavens

> Audit réalisé le 14/12/2026 sur `main` @ `678207d`, en **lecture seule** (aucun fichier du projet modifié à part la création de ce document).
> Stack : React 18 + Vite 5 + Tailwind 3 + shadcn/ui (base Lovable), déployé sur Netlify depuis `main`.

## Résumé (5 lignes)

1. Le site **build, se déploie et fonctionne** (build OK, TypeScript OK même en mode strict), mais **`npm run lint` échoue** (10 erreurs) et `npm audit` remonte 26 vulnérabilités, presque toutes liées aux outils de build.
2. **Sur mobile, /menu a un vrai bug d'usage** : la barre de catégories « sticky » ne reste pas collée en haut (cassée par `overflow-x-hidden`), et elle prend de toute façon 240 px (30 % de l'écran).
3. **Le poids est le problème n°1** : 19,6 Mo d'images non redimensionnées (jusqu'à 1920×2560 / 892 Ko), aucun `srcset`, et un cache Netlify `max-age=0` sur des assets pourtant hashés → 1,8 Mo pour la home (LCP mobile mesuré à 8,4 s) et 2,2 Mo pour les 12 premières photos de la galerie, en 4G.
4. **Les données sont dispersées et mélangées à l'UI** : menu et prix codés en dur dans `Menu.tsx`, téléphone ×11, adresse et horaires **incohérents** d'une page à l'autre, et un SEO cassé (domaine canonique inexistant, og:image et favicon hébergés chez Lovable, description qui parle de « pizzas » absentes de la carte).
5. Environ 75 % du code UI et des dépendances est mort (héritage Lovable/shadcn). Un nettoyage, l'extraction des données et un pipeline d'images rendraient la refonte du contenu simple et sûre, sans backend.

---

## Résultats des commandes

| Commande | Résultat |
|---|---|
| `npm run build` | ✅ OK en 27,6 s. JS : `index` 265 Ko (75 Ko gzip) + `vendor` 160 Ko (52 Ko) + `ui` 146 Ko (47 Ko). CSS 85 Ko (14 Ko). **`dist/` = 20 Mo, dont 76 images (19 Mo)** |
| `npm run lint` | ❌ **17 problèmes (10 erreurs, 7 warnings)** : `Galerie.tsx` (2× `any`, 4× `no-case-declarations`), `Contact.tsx:35` (`no-case-declarations`), `tailwind.config.ts:117` (`require`), `ui/command.tsx`, `ui/textarea.tsx`, + 7 warnings `react-refresh` dans `ui/` |
| `tsc --noEmit -p tsconfig.app.json` | ✅ 0 erreur. Toujours 0 avec `--strict --noImplicitAny --strictNullChecks` forcés (bonne nouvelle : le passage en strict est gratuit) |
| `tsc --noEmit -p tsconfig.node.json` | ✅ 0 erreur |
| `npm audit` | ⚠️ 26 vulnérabilités (1 critique, 18 hautes, 7 modérées). En `--omit=dev` : 15. Seule celle de **`react-router-dom` 6.30.1** (`@remix-run/router`) concerne le code exécuté chez le visiteur ; le reste touche les outils de build (cross-spawn, rollup, vite, postcss, sharp…) ou des paquets inutilisés (zod) |
| Lighthouse mobile | ✅ **Mesuré à l'étape 0** via PageSpeed Insights sur la production (`7heavens.netlify.app`) : voir « Référence Lighthouse » plus bas |

**Site en production** : **trois** projets Netlify sont liés à ce dépôt (`7-heavens`, `7heavens`, `7heave`) et se déploient depuis `main`. `7heavens.netlify.app` et `7-heavens.netlify.app` servent le même build (Netlify Forms activé sur `7-heavens`). **Le QR code pointe vers `https://7-heavens.netlify.app/menu`**, qui devient l'URL canonique. `/menu` répond 200 sur les deux. **Aucun domaine personnalisé.** `7heavens.dz` n'existe pas (NXDOMAIN).

---

## Vérification de la première analyse

| # | Point | Verdict | Détail |
|---|---|---|---|
| 1 | canonical / og:url / twitter:url → `https://7heavens.dz` inexistant | ✅ **Confirmé** | Le DNS renvoie NXDOMAIN. Google reçoit un canonical vers un domaine mort. `index.html:15,27,32` |
| 2 | favicon et og:image hébergés sur le stockage Lovable | ✅ **Confirmé**, avec 2 compléments | Les URL répondent encore (200), mais rien ne garantit que ça dure. En plus, **le nom de fichier contient des espaces non encodés** (`LOGO (2).jpg`), ce qui casse certains scrapers (WhatsApp, Facebook), et le favicon est un JPG déclaré `image/x-icon`. `public/favicon.ico` existe mais n'est pas utilisé (probablement celui par défaut de Lovable) |
| 3 | 78 images / ~20 Mo, 1920×2560 à 600–900 Ko, doublons | ✅ **Confirmé, comptage corrigé** | **83 fichiers / 19,6 Mo** : 79 `.webp` (dont un fichier nommé `..webp`) + 4 `.svg` placeholders inutilisés. 18 images en 1920×2560 (de 416 à 892 Ko). Doublons identiques (même hash) : `9.webp = 24.webp` et `interior-1.webp = restaurant-interior.webp`. **Conséquence en plus** : la galerie affiche ces photos **deux fois** |
| 4 | Menu complet hardcodé dans `Menu.tsx` (628 lignes), mélangé à l'UI | ✅ **Confirmé** | 628 lignes, données aux lignes 64–273. On y trouve aussi **12 imports d'images inutilisés** (`food1`…`food12`), des clés mortes `"Salades"` et `"Wok"` dans `categoryImages`, un mode `displayMode: "list"` et un composant `SimpleMenuList` jamais utilisés |
| 5 | Images de catégories liées par le nom (`categoryImages["..."]`) | ✅ **Confirmé** | Pire encore : le nom sert aussi à **3 autres endroits** — `isBoissons` (l.342), la liste `object-contain` (l.524) et `"Pâtes"` (l.503). Renommer une catégorie casse silencieusement l'image et la mise en page |
| 6 | Téléphone en dur ~10 fois dans 6 fichiers | ✅ **Confirmé** | **11 occurrences dans 6 fichiers** : `FloatingWhatsApp`, `Footer`, `Navbar`, `Contact` (×4), `Reservation` (×3), `index.html`. L'email (×3), l'adresse (×6), les horaires (×2) et les réseaux sociaux (×9 liens dans 3 fichiers) sont dans le même cas |
| 7 | Galerie : `import.meta.glob` + alt générés depuis les noms de fichiers | ✅ **Confirmé, impact sous-estimé** | Les alt donnent « Photo food1 », « Photo 9 »… et ce texte **s'affiche aussi en légende**. Le glob `eager` met les 76 URL dans le bundle principal, **chargé aussi par /menu**. Les images du menu (burger 413 px, boissons…) se retrouvent mélangées dans la galerie. Le tri aléatoire (`Math.random` dans un `sort`) change l'ordre à chaque clic de filtre |
| 8 | ~45 composants shadcn et ~12 dépendances inutilisés, EmailJS/Netlify Forms inutilisés, fichiers Lovable morts | ✅ **Confirmé, chiffres précisés** | **44 des 49 fichiers `ui/` sont morts.** Seuls servent vraiment `toast`, `toaster`, `use-toast`, `calendar` et `button`. `Sonner`, `TooltipProvider` et `QueryClientProvider` sont montés dans `App.tsx` **sans jamais être utilisés**. Dépendances inutilisées : `@emailjs/browser`, `@hookform/resolvers`, `zod`, `react-hook-form`, `cmdk`, `embla-carousel-react`, `input-otp`, `react-resizable-panels`, `recharts`, `vaul`, `next-themes`, `sonner`, `@tanstack/react-query`, **~25 paquets `@radix-ui/*`**, et en dev `lovable-tagger` et `@tailwindcss/typography` (non branché). Fichiers morts : `README.md` (Lovable), `CONFIGURATION_EMAIL.md`, `GUIDE_EMAILJS_GRATUIT.md`, `GUIDE_NETLIFY_FORMS.md`, `public/contact-form.html`, `public/placeholder.svg`, `convert-single.js` (pointe vers un `pates-cover-temp.png` inexistant), `bun.lockb` (doublon de `package-lock.json`), `src/components/NavLink.tsx`, `src/hooks/use-mobile.tsx` |
| 9 | Même titre partout, pas de sitemap, pas de JSON-LD, Google Fonts via `@import` CSS | ✅ **Confirmé, avec un complément** | En plus : `/sitemap.xml` répond **200 avec la page d'accueil** (fallback SPA), donc toute URL inventée est une « soft 404 ». Les fonts chargent **11 styles** (Playfair ×6 + Inter ×5) via une chaîne bloquante HTML → CSS → CSS Google → woff2 |

---

## Problèmes classés par priorité

Légende : 🔴 critique · 🟠 important · 🟡 nettoyage · 🟢 bonus

### 🔴 Critique

| # | Problème | Fichier(s) | Impact | Solution |
|---|---|---|---|---|
| C1 | **Barre de catégories du menu non collante.** `position: sticky` ne fonctionne pas parce que `<main>` a `overflow-x-hidden` (vérifié : `top = -452px` après scroll). En plus, sur 375 px elle fait **240 px de haut** (4 rangées + une case vide) | `src/pages/Menu.tsx:395, 447–474` | Le client qui scanne le QR et descend dans « Plats » doit remonter tout en haut pour changer de catégorie. C'est l'usage principal du site | Remplacer `overflow-x-hidden` par `overflow-x-clip` (ou le retirer), passer à une **rangée unique de chips qui défilent horizontalement** (~56 px), `top` aligné sur la vraie hauteur de la navbar, et scroll automatique vers le début de la liste au changement de catégorie |
| C2 | **Images démesurées**, sans `srcset`, `width`/`height` ni `fetchpriority` | `src/assets/*`, toutes les pages | Home ≈ **1,4 Mo** avant la carte (hero 366 Ko + réservation 382 Ko + about 350 Ko), Galerie ≈ **2,2 Mo pour 12 vignettes** affichées en 343 px de large, ~16 Mo si on clique « Charger plus » jusqu'au bout. LCP mobile estimé à 4–6 s en 4G, data mobile gaspillée | Pipeline `sharp` (déjà en devDependency) : variantes 400/800/1200 px en **AVIF + WebP**, qualité ~70, composant `<ResponsiveImage>` avec `srcset`/`sizes`/`width`/`height`, `fetchpriority="high"` sur le hero, `loading="lazy"` partout ailleurs. Logo : 96 px au lieu de 1170 px |
| C3 | **Cache désactivé sur les assets hashés** : `Cache-Control: max-age=0, must-revalidate` sur `/*`, vérifié en production | `netlify.toml:14–17` | Chaque visite revalide chaque JS et chaque image (allers-retours réseau sur mobile), les visiteurs réguliers ne profitent d'aucun cache | `/assets/*` → `public, max-age=31536000, immutable`. Garder `max-age=0` seulement pour `index.html` |
| C4 | **Trois projets Netlify** (`7-heavens`, `7heavens`, `7heave`) déployés depuis `main` | Netlify (hors repo) | Supprimer ou renommer le mauvais projet casserait le QR imprimé | ✅ Résolu à l'étape 0 : le QR pointe vers `https://7-heavens.netlify.app/menu`. On ne touche à **aucun** des trois projets. URL canonique documentée dans le README |
| C5 | **SEO pointé vers un domaine mort** + og:image et favicon chez Lovable (URL avec espaces) | `index.html:15,18,27,30,32,33` | Google peut ignorer ou désindexer les pages, l'aperçu WhatsApp/Facebook peut être cassé, et le jour où Lovable purge ses fichiers, l'icône et l'aperçu disparaissent | Canonical/og:url vers l'URL réellement servie, `og-image.jpg` 1200×630 et favicons (`favicon.ico`, `apple-touch-icon.png` 180 px, `icon-192/512.png`) dans `public/` |

### 🟠 Important

| # | Problème | Fichier(s) | Impact | Solution |
|---|---|---|---|---|
| I1 | **Données métier en dur et dispersées** : menu, prix, téléphone ×11, email ×3, adresse ×6, horaires ×2, réseaux ×9 | `Menu.tsx`, `Contact.tsx`, `Reservation.tsx`, `Footer.tsx`, `Navbar.tsx`, `FloatingWhatsApp.tsx`, `OpeningHoursSection.tsx`, `MapSection.tsx`, `index.html` | Refaire le contenu = modifier 9 fichiers à la main, avec un risque élevé d'oubli ou d'incohérence | `src/data/menu.ts` (typé, chaque catégorie a un `id` slug + `image` + options d'affichage) et `src/config/site.ts` (téléphone, WhatsApp, email, adresse, horaires par jour, réseaux), importés partout |
| I2 | **Informations incohérentes** : Contact dit « 12h–23h, ouvert tous les jours » alors que vendredi = 18h–23h ; Footer dit « Centre-ville » alors qu'ailleurs c'est « 12 Rue Boudjellal Ahmed, Hai El Moudjahiddine » ; Google Maps affiche « 7heavens bistrot » | `Contact.tsx:160–161`, `Footer.tsx:20`, `OpeningHoursSection.tsx:16` | Clients qui se déplacent le vendredi midi pour rien, NAP (nom/adresse/téléphone) incohérent pour le SEO local | Une seule source (`site.ts`). **À valider avec le client** : horaires réels, nom officiel, adresse |
| I3 | **Description SEO fausse** : « pizzas artisanales », mots-clés « pizzeria oran », alors qu'il n'y a **aucune pizza à la carte** | `index.html:7,9` | Mauvais ciblage, déception des visiteurs | Réécrire la description avec le vrai contenu (pâtes, risotto, burgers, brunch…) après validation du nouveau menu |
| I4 | **Même `<title>` et même description sur toutes les pages**, contenu rendu uniquement côté client (CSR) | `index.html`, `App.tsx` | /menu, /galerie et /contact ne sont pas différenciés dans Google, et le HTML initial est vide (rien ne s'affiche avant le JS) | Titre et description par route, puis **prérendu statique** des 5 routes au build (ex. `vite-react-ssg` ou script Puppeteer). Ça reste 100 % statique |
| I5 | **Pas de JSON-LD `Restaurant`/`Menu`, pas de sitemap** ; `/sitemap.xml` renvoie la home avec un 200 | `index.html`, `public/` | Pas de fiche enrichie (horaires, prix, menu) dans Google | `<script type="application/ld+json">` Restaurant (adresse, géo, horaires, `servesCuisine`, `priceRange`, `hasMenu` → /menu), `public/sitemap.xml`, ligne `Sitemap:` dans `robots.txt` |
| I6 | **Réservation : dates passées sélectionnables**, créneaux de 12h–17h30 proposés le vendredi (fermé), créneau 23:00 alors que la fermeture est à 23h, texte « sélectionnez une date pour voir les disponibilités » alors que tous les créneaux s'affichent déjà | `Reservation.tsx:24–29, 139–152, 174` | Réservations impossibles envoyées sur WhatsApp, échanges inutiles pour le personnel | `disabled={{ before: today }}`, créneaux calculés depuis les horaires du jour choisi (`site.ts`), dernier créneau = fermeture − 1h |
| I7 | **Débordement horizontal sur Réservation** : les cartes font 379 px pour un écran de 375 px (le calendrier est trop large), le bord droit est rogné et masqué par `overflow-x-hidden` | `Reservation.tsx:120–153` | Rendu « cassé », calendrier collé au bord | `p-4` → `p-2` sur le calendrier, cellules `w-9`, `min-w-0` sur les colonnes de la grille |
| I8 | **Poids JS inutile chargé par /menu** : pas de découpage par route, la page Réservation (react-day-picker + date-fns + locale) et les 76 URL de la galerie sont dans le bundle principal ; framer-motion complet ; 3 providers inutiles | `App.tsx`, `vite.config.ts`, `Galerie.tsx:15` | ~170 Ko brotli de JS pour afficher une carte de restaurant | `React.lazy` par route (garder /menu dans le chunk initial ou le précharger), `LazyMotion` + `m` ou animations CSS, retirer Sonner, TooltipProvider et QueryClient |
| I9 | **Google Fonts via `@import` dans le CSS**, 11 styles | `src/index.css:1`, `index.html:36–37` | Chaîne bloquante de 3 requêtes avant le texte, FOUT/CLS | Fonts auto-hébergées en woff2 (`@fontsource-variable/inter`, Playfair 600/700 seulement), `<link rel="preload">` des 2 fichiers critiques, `font-display: swap` |
| I10 | **Animations coûteuses sur mobile** : `backdrop-blur` sur chaque carte du menu (23 éléments floutés sur « Plats »), `AnimatePresence mode="wait"` qui retarde l'affichage d'une catégorie (~0,3–0,6 s), animations `x` qui débordent, flèche de scroll en boucle infinie, et **aucun respect de `prefers-reduced-motion`** | `Menu.tsx:285, 479–486`, `Hero.tsx:87–93`, toutes les sections | Saccades sur les Android d'entrée de gamme, impression de lenteur au changement de catégorie | Supprimer le blur sur les cartes (fond opaque `neutral-900`), transition simple en opacité, `<MotionConfig reducedMotion="user">` |
| I11 | **Navbar** : le listener de scroll est ré-attaché à chaque événement (`[lastScrollY]` en dépendance), `setState` à chaque pixel, listener non `passive` | `Navbar.tsx:22–43` | Re-renders continus pendant le scroll → jank | `useRef` pour `lastScrollY`, `{ passive: true }`, throttle avec `requestAnimationFrame` |
| I12 | **Accessibilité des lightbox et du menu mobile** : pas de `role="dialog"`/`aria-modal`, pas de fermeture avec Échap, pas de piège de focus, scroll du body pas bloqué. Bouton burger sans `aria-expanded`, `aria-label` en anglais, liens sociaux du menu mobile sans `aria-label` | `Menu.tsx:597–623`, `Galerie.tsx:194–219`, `Navbar.tsx:108–116, 167–179` | Navigation clavier et lecteur d'écran impossibles | Utiliser le `Dialog` Radix (déjà dans les dépendances) ou un composant léger avec Échap + focus + scroll-lock, labels en français |
| I13 | **Footer : téléphone et email non cliquables**, cibles tactiles sociales de 32 px | `Footer.tsx:23–34, 39–73` | Sur mobile, on ne peut ni appeler ni écrire depuis le footer | Liens `tel:` / `mailto:`, cibles de 44 px minimum |
| I14 | **Bouton WhatsApp flottant** : il masque du contenu (dernière ligne des horaires, copyright du footer), utilise `target="_blank"` alors que les formulaires sont passés à `location.href` pour TikTok/Instagram, et n'a pas de message pré-rempli | `FloatingWhatsApp.tsx`, `Footer.tsx` | Contenu caché, comportement incohérent dans les navigateurs intégrés | `padding-bottom` sur le footer + `env(safe-area-inset-bottom)`, même stratégie de lien partout (`buildWhatsAppUrl()` dans `site.ts`), texte par défaut « Bonjour 7 Heavens, … » |
| I15 | **Contenu non vérifiable** : témoignages probablement fictifs (« Sarah B., Critique Gastronomique »), statistiques « 5+ années / 50+ plats / 1000+ clients », « chef formé dans les meilleures cuisines d'Italie » | `TestimonialsSection.tsx`, `AboutSection.tsx:59–84` | Crédibilité et risque de pratique commerciale trompeuse | **À valider avec le client** : vrais avis Google (avec autorisation) ou retrait de la section |
| I16 | **Netlify Forms actif** sur `7-heavens` + `public/contact-form.html` publié et indexable | `public/contact-form.html` | Point d'entrée de spam inutile (les formulaires passent par WhatsApp) | Supprimer le fichier, désactiver la détection de formulaires dans Netlify |
| I17 | **Pas d'en-têtes de sécurité** (vérifié en production : seul HSTS est présent) | `netlify.toml` | Score « Bonnes pratiques » plus bas, clickjacking possible | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, CSP simple (self + Google Maps + fonts si non auto-hébergées) |
| I18 | `react-router-dom` 6.30.1 vulnérable (`@remix-run/router` ≤ 1.23.2) + outils de build vulnérables | `package.json` | Risque faible pour un site statique sans loaders, mais facile à corriger | `npm audit fix` (sans `--force`) après le retrait des dépendances inutiles |

### 🟡 Nettoyage

| # | Problème | Fichier(s) | Solution |
|---|---|---|---|
| N1 | 44 composants `ui/` morts, ~38 dépendances inutilisées (voir point 8) | `src/components/ui/`, `package.json` | Garder `toast`, `toaster`, `use-toast`, `calendar`, `button` (ou les remplacer). Désinstaller le reste |
| N2 | Fichiers Lovable et guides morts : `README.md`, 3 guides EmailJS/Netlify Forms, `bun.lockb`, `convert-single.js`, `NavLink.tsx`, `use-mobile.tsx`, `public/placeholder.svg`, `lovable-tagger` dans `vite.config.ts` | racine, `src/`, `public/` | Supprimer et réécrire un vrai README (lancer le projet, modifier le menu, ajouter une image, URL canonique, rappel QR /menu) |
| N3 | Assets morts ou en double : `9/24.webp`, `interior-1/restaurant-interior.webp`, `..webp`, 4 placeholders SVG, images numérotées `1.webp`…`31.webp` sans nom | `src/assets/` | Ranger en `assets/menu/<categorie>/`, `assets/ambiance/`, `assets/brand/`, avec des noms parlants |
| N4 | **Lint en échec** (10 erreurs) | `Galerie.tsx`, `Contact.tsx`, `tailwind.config.ts`, `ui/*` | Les erreurs `ui/*` disparaissent avec N1 ; accolades dans les `case` ; typer le glob ; `import animate from "tailwindcss-animate"` |
| N5 | TypeScript en mode laxiste (`strict: false`, `noImplicitAny: false`, `strictNullChecks: false`) alors que le code passe déjà en strict | `tsconfig*.json` | Activer `strict: true` (0 erreur aujourd'hui) |
| N6 | `<>` sans `key` dans un `.map` (warning React en dev) + `key` inutile sur l'enfant, case vide codée en dur `index === 8` (« pour remplacer Crêpes ») | `Menu.tsx:455–471` | Disparaît avec la refonte des chips (C1) |
| N7 | Code dupliqué : 3 blocs SVG TikTok, 3 listes de liens sociaux, 2 iframes Google Maps, 2 lightbox, 4 « hero de page » quasi identiques, 2 constructions de message WhatsApp, `window.scrollTo` en double (`Menu.tsx:390` + `ScrollToTop`) | divers | Composants `SocialLinks`, `PageHero`, `Lightbox`, `MapEmbed` ; helper `whatsapp.ts` |
| N8 | `netlify.toml` : `functions = "netlify/functions"` (dossier inexistant), commentaires d'exemple | `netlify.toml` | Nettoyer |
| N9 | Page 404 en anglais, sans navbar, avec un lien `<a href>` qui recharge toute la page, et un `console.error` en production | `NotFound.tsx` | 404 en français avec la navbar, liens vers Menu et Accueil |
| N10 | Fautes dans le menu actuel : « Café capsue », « Laté Macchiato », « Stroop », « fruits de bouji », « Mise », « La présidentiel », « Jus préssé », « Italien beef », « Panne », « au tomate confit » | `Menu.tsx` | Sans objet si le client fournit le nouveau menu, mais à relire |
| N11 | Types de pâtes (« Spaghetti – Tagliatelles – Penne – Linguine ») **masqués sous 1024 px** (`hidden lg:inline-block`), donc invisibles pour ~90 % des visiteurs | `Menu.tsx:503–507` | Afficher sur mobile sous le titre de la catégorie (champ `note` dans `menu.ts`) |
| N12 | Les boissons (33 lignes sans description) s'affichent en grosses cartes avec un séparateur vide, et chaque nom de plat est un `<h3>` (40 h3 sur la page Boissons) | `Menu.tsx:275–308, 551–567` | Mode « liste compacte » (nom … prix) pour les items sans description, `<ul>/<li>` sémantiques |
| N13 | Hiérarchie de titres irrégulière (`h4` dans le footer sans `h2`/`h3` parent), `h-screen` (100vh) sur le hero, ce qui pose problème sur mobile avec la barre d'adresse | `Footer.tsx`, `Hero.tsx:8` | `h-[100svh]`, titres de footer en `<p>` ou `h2` |
| N14 | Le dernier commit ajoute des lignes vides dans 9 fichiers sans rapport (bruit lié aux fins de ligne) | historique git | Ajouter un `.gitattributes` (`* text=auto eol=lf`) |

### 🟢 Bonus

| # | Idée | Bénéfice |
|---|---|---|
| B1 | Ancres par catégorie : `/menu#pates` (la route `/menu` ne bouge pas) | Partage direct d'une catégorie, retour arrière cohérent |
| B2 | PWA légère (manifest + icônes) | Le menu reste lisible avec un réseau faible dans la salle |
| B3 | Carte Google Maps en « click-to-load » (image statique + bouton) | Évite ~500 Ko–1 Mo de JS Google Maps et le piège de scroll de l'iframe sur mobile |
| B4 | Badge « Nouveau » / « Signature » / « Épicé » dans `menu.ts` | Mise en avant des plats sans toucher au code UI |
| B5 | Test de non-régression `/menu` (Playwright ou simple `curl` sur le deploy preview) dans la checklist de merge | Protège le QR imprimé |
| B6 | Un seul domaine personnalisé (ex. `7heavens-oran.com`), branché sur le **même** projet Netlify que le QR, avec redirection 301 depuis le second projet | SEO + image de marque, sans casser l'URL du QR |

---

## Estimation des gains (mobile, 4G)

Les valeurs « avant » sont **mesurées** pour les poids (build local identique à la production, même hash `index-rE_jpzmr.js`). Les scores Lighthouse sont **estimés**.

| Page | Poids avant | Poids après (cible) | Principaux leviers |
|---|---|---|---|
| `/` (home) | **1 842 Kio mesurés** (JS 170 Ko br + CSS 14 Ko + fonts + images ~1,1 Mo + carte Google) | **~350 Ko** (carte en click-to-load) | Hero 800w AVIF ~70 Ko, images lazy redimensionnées, fonts auto-hébergées, JS −40 % |
| `/menu` (cible du QR) | **773 Kio mesurés** (JS 170 Ko + fonts + hero 366 Ko + image catégorie 100–300 Ko) | **~250 Ko** | Pareil, et le JS galerie/réservation ne se charge plus |
| `/galerie` (12 premières) | ~2,4 Mo | **~550 Ko** | Vignettes 600w (~40 Ko chacune), grande image chargée seulement dans la lightbox |
| `dist/` total | 20 Mo | ~6–8 Mo (selon les nouvelles photos) | Variantes redimensionnées, doublons et placeholders supprimés |
| Visite suivante | tout est revalidé (max-age=0) | ~0 Ko (cache immutable) | C3 |

### Référence Lighthouse (mesurée à l'étape 0)

Mesures PageSpeed Insights, profil **mobile**, sur `https://7heavens.netlify.app` (build de `main` @ `678207d`), le 14/12/2026 vers 01h00.

| Page | Perf. | Access. | Bonnes prat. | SEO | FCP | **LCP** | TBT | CLS | Speed Index | Poids total |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | **73** | 91 | 100 | 100 | 1,8 s | **8,4 s** | 0 ms | 0 | 3,7 s | 1 842 Kio |
| `/menu` | **82** | 96 | 100 | 100 | 1,8 s | **4,7 s** | 10 ms | 0 | 3,0 s | 773 Kio |
| `/galerie` | **87** | 94 | 100 | 100 | 1,8 s | **3,8 s** | 30 ms | 0 | 2,7 s | — (Lighthouse ne fait pas défiler la page, donc il sous-estime la galerie) |

Points remontés par Lighthouse : images trop lourdes (« Améliorer l'affichage des images »), requêtes bloquant le rendu (Google Fonts via `@import`), requête LCP non détectable dans le HTML (CSR), JS et CSS inutilisés, **contraste insuffisant**, **cibles tactiles trop petites** et **ordre des titres non séquentiel** (home).

> Correction par rapport à mes estimations : Bonnes pratiques et SEO sont déjà à 100. Lighthouse vérifie seulement que le canonical est une URL valide, **pas que le domaine existe**. Le problème C5 reste donc réel pour Google, même s'il ne fait pas baisser le score. Le vrai point faible est le **LCP** (8,4 s sur la home, 4,7 s sur /menu ; la cible « bon » est < 2,5 s).

| Score Lighthouse mobile | Avant (mesuré) | Après (cible) |
|---|---|---|
| Performance | 73 (home) / 82 (menu) / 87 (galerie) | **95+** (LCP < 2,5 s : hero AVIF ~70 Ko préchargé + prérendu) |
| Accessibilité | 91 / 96 / 94 | **100** (contraste, cibles tactiles, titres) |
| Bonnes pratiques | 100 | 100 (à conserver en ajoutant les en-têtes de sécurité) |
| SEO | 100 | 100, avec en plus un canonical réel, un JSON-LD et un sitemap (non mesurés par Lighthouse) |

---

## Plan d'action (branche `refonte`, jamais directement sur `main`)

> Règle pour toutes les étapes : chaque push sur `refonte` produit un **deploy preview Netlify**. On y vérifie `/menu` sur un vrai téléphone **avant** toute PR vers `main`. La route `/menu`, la redirection SPA de `netlify.toml` et les trois projets Netlify ne sont jamais supprimés.

0. **Préparation (aucun changement de code)**
   - Scanner le QR et noter l'URL exacte (quel projet Netlify, avec ou sans slash final ou paramètres).
   - `git switch -c refonte` depuis `main`, activer les branch deploys Netlify pour `refonte`.
   - Lancer un Lighthouse mobile de référence sur la production (`/` et `/menu`), après accord pour installer `lighthouse`.
   - Faire valider par le client : horaires réels, adresse officielle, nom (« 7 Heavens » ou « 7heavens bistrot »), témoignages et statistiques, et récupérer le nouveau menu, les prix et les photos.

1. **Nettoyage sans changement visuel** (N1–N5, N8, I16, I18) : supprimer les composants, dépendances et fichiers morts, `npm audit fix`, corriger le lint, activer `strict`. Vérifier que le site est identique à l'œil et que `npm run lint && npm run build` passent.

2. **Extraction des données** (I1, I2, C5 en partie) : `src/config/site.ts` + `src/data/menu.ts` (catégories avec `id` slug, image, note, items `{ name, description?, price: number }`, prix formatés à l'affichage), helper `whatsapp.ts`. Tous les composants lisent ces fichiers. **Aucun changement visuel attendu.**

3. **Pipeline images** (C2, N3) : script `scripts/images.mjs` (sharp) qui génère des variantes AVIF/WebP 400/800/1200 à partir de `assets-src/`, composant `<ResponsiveImage>`, galerie basée sur une liste explicite avec de vrais `alt`. Supprimer les doublons.

4. **Menu mobile** (C1, I10, N6, N11, N12) : chips horizontales réellement sticky, scroll vers la liste au changement de catégorie, mode liste compacte pour les boissons, plus de `backdrop-blur` sur les cartes, `MotionConfig reducedMotion="user"`. Tester à 360, 375 et 414 px.

5. **Performance et infra** (C3, I8, I9, I11, I17) : en-têtes cache et sécurité dans `netlify.toml`, fonts auto-hébergées, `React.lazy` par route, `LazyMotion`, navbar optimisée.

6. **SEO** (C5, I3, I4, I5, N9) : canonical vers l'URL du QR, og-image et favicons locaux, titres et descriptions par page, JSON-LD Restaurant + Menu, `sitemap.xml`, prérendu statique des 5 routes, 404 en français.

7. **Bugs et accessibilité** (I6, I7, I12–I14, N13) : contraintes du calendrier et créneaux par jour, débordement de Réservation, lightbox et menu mobile accessibles, footer cliquable, bouton WhatsApp flottant.

8. **Intégration du nouveau contenu** (menu, prix, images du client) : uniquement dans `menu.ts`, `site.ts` et `assets-src/`.

9. **Recette et mise en production** : Lighthouse mobile sur le deploy preview (comparaison avec l'étape 0), test du QR **pointé vers l'URL du preview** (`/menu`), test des liens WhatsApp depuis Instagram et TikTok (navigateurs intégrés), puis PR `refonte` → `main` relue avant merge. Vérifier `/menu` en production juste après le déploiement.

---

## Suivi — Étape 0 (14/12/2026)

| Tâche | État | Détail |
|---|---|---|
| Branche `refonte` | ✅ Créée **en local** depuis `main` @ `678207d` (identique à `origin/main`) | Pas encore poussée sur GitHub, aucun commit |
| Config Netlify | ✅ Vérifiée (lecture seule) | Les **deux** projets (`7heavens` et `7-heavens`) se déploient **automatiquement depuis `main` sur GitHub** et servent le même commit. Tout merge dans `main` met donc à jour les deux URL en même temps. L'API ne montre pas le réglage « branch deploys » : le plus simple est d'ouvrir une **PR brouillon `refonte` → `main`**, puisque Netlify crée un *Deploy Preview* pour chaque PR par défaut, sans toucher aux réglages |
| Référence Lighthouse | ✅ Mesurée | Voir « Référence Lighthouse » ci-dessus |
| URL du QR code | ✅ Confirmée | `https://7-heavens.netlify.app/menu` (projet `7-heavens`). C'est l'URL canonique partout (canonical, og:url, sitemap, JSON-LD) |
| Validation client | ⏳ **À faire par toi** | Checklist ci-dessous |

### Checklist à valider avec le client

**Informations de base (une seule version, qui sera utilisée partout)**
- [ ] Nom officiel : « 7 Heavens », « 7Heavens », « 7 Heavens Restaurant » ou « 7heavens bistrot » (le nom affiché sur Google Maps) ?
- [ ] Adresse exacte : « 12 Rue Boudjellal Ahmed, Hai El Moudjahiddine, Oran » ? Le footer dit « Centre-ville »
- [ ] Horaires réels **jour par jour**. Le vendredi est-il bien 18h–23h ? La page Contact dit « ouvert tous les jours 12h–23h »
- [ ] Heure de la dernière réservation acceptée (ex. 22h00) et durée d'une table (le site dit « 1h30 »)
- [ ] Numéro WhatsApp et numéro d'appel : est-ce le même (+213 54 25 52 188) ?
- [ ] Email : `7.heaven.bistro@gmail.com` toujours valide ?
- [ ] Liens Instagram, Facebook et TikTok toujours valides ?
- [ ] Nom de domaine : en achètent-ils un (ex. `.com` ou `.dz`) ou reste-t-on sur `netlify.app` ?

**Contenu marketing à confirmer ou retirer**
- [ ] Témoignages (« Sarah B., Critique Gastronomique », etc.) : sont-ils réels ? Sinon, on utilise de vrais avis Google avec accord, ou on retire la section
- [ ] Chiffres « 5+ années », « 50+ plats signature », « 1000+ clients »
- [ ] Phrase « chef formé dans les meilleures cuisines d'Italie »
- [ ] Mention « 100% fait maison » et « Service continu le week-end »

**Nouveau menu (à fournir de préférence dans un tableur)**
- [ ] Liste des catégories **dans l'ordre d'affichage souhaité**
- [ ] Pour chaque plat : nom, description courte (facultative), prix en DA, badge éventuel (Nouveau / Signature / Épicé / Végétarien)
- [ ] Les notes de catégorie (ex. « Spaghetti – Tagliatelles – Penne – Linguine » pour les pâtes)
- [ ] Les suppléments et options (sirops, cuissons, etc.)

**Photos**
- [ ] Une photo par catégorie (format portrait ou 4:3, la meilleure qualité disponible, **sans texte incrusté**)
- [ ] Photos d'ambiance de la salle (3 à 6)
- [ ] Logo en haute définition (idéalement en SVG ou PNG transparent)
- [ ] Autorisation d'utiliser les photos (si elles viennent d'un photographe ou d'Instagram)

---

## Décisions de périmètre (validées le 14/12/2026)

Ces décisions remplacent les recommandations correspondantes plus haut dans le document.

- **URL canonique** : `https://7-heavens.netlify.app`. Aucun domaine personnalisé (B6 abandonné).
- **Netlify** : trois projets (`7-heavens`, `7heavens`, `7heave`), on ne touche à aucun, y compris leurs réglages (I16 : on supprime seulement `public/contact-form.html`, sans désactiver Netlify Forms).
- **Pas de prérendu statique / SSG** (I4 : titres et descriptions par page uniquement côté client).
- **Pas de CSP** (I17) : seulement `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`.
- **Pas de PWA** (B2 abandonné).
- **Images** : WebP en 800 et 1200 px, **pas d'AVIF** (C2).
- **Priorité absolue : le LCP** (8,4 s sur la home, 4,7 s sur /menu).
- **Ordre** : étapes 1 → 2 → 3 → 4 en priorité. À la fin de chaque étape : `npm run lint && npm run build`, commit sur `refonte`, push, lien du deploy preview, puis attente de validation. **Jamais de merge dans `main` sans accord explicite.**

## Suivi — Étape 1 : nettoyage sans changement visuel

- Supprimé : 45 composants `ui/` inutilisés (gardés : `button`, `calendar`, `toast`, `toaster`), `NavLink.tsx`, `use-mobile.tsx`, les providers inutiles de `App.tsx` (Sonner, TooltipProvider, QueryClientProvider), `lovable-tagger`, les guides EmailJS/Netlify Forms, `public/contact-form.html`, `public/placeholder.svg`, `convert-single.js`, `bun.lockb`, `src/assets/..webp` et les 4 placeholders SVG.
- Dépendances : **40 paquets désinstallés**. Il reste 13 dépendances de production.
- `npm audit fix` (sans `--force`) : 26 → 14 vulnérabilités, **plus aucune critique**. Celles qui restent demandent des mises à jour majeures (react-router 7, vite 6+, sharp 0.35) : à traiter à part.
- Lint : 17 → **0 erreur** (1 warning standard shadcn dans `button.tsx`). TypeScript passe en `strict: true`.
- Config : `netlify.toml` nettoyé (comportement identique), variables CSS `sidebar` et `.dark` mortes supprimées, README réécrit.
- **Reporté à l'étape 3** : la suppression des doublons d'images (`9 = 24`, `interior-1 = restaurant-interior`), parce que retirer ces photos de la galerie serait un changement visible.

## Suivi — Étape 2 : données centralisées, sans changement visuel

- **`src/data/menu.ts`** : la carte complète (10 catégories, 96 plats), générée par script à partir de l'ancien `Menu.tsx` pour éviter toute erreur de recopie. Chaque catégorie a un `id` stable, son `image`, et ses options d'affichage (`imageFit`, `note`, `splitLabel`, `gridGapBefore`) au lieu de conditions sur le nom dans le code. Les prix sont des nombres (`1500`), affichés « 1500 DA » par `formatPrice`.
- **`src/config/site.ts`** : téléphone (3 formats), email, adresse, liens Google Maps, horaires par jour, réseaux sociaux, URL canonique.
- **`src/lib/whatsapp.ts`** : construction des liens WhatsApp (bouton flottant, réservation, contact).
- `Menu.tsx` ne fait plus qu'afficher les données (le mode d'affichage « liste », jamais utilisé, est supprimé). `Footer`, `Navbar`, `FloatingWhatsApp`, `MapSection`, `OpeningHoursSection`, `Contact` et `Reservation` lisent `site.ts`. Le logo TikTok, copié 3 fois, devient un composant.
- `index.html` : téléphone et adresse des balises meta injectés depuis `site.ts` au build (petit plugin dans `vite.config.ts`). Le canonical et l'og:url restent à corriger à l'étape SEO.
- Il ne reste **plus aucun téléphone, email, adresse, horaire ou lien social en dur** dans `src/` hors de `site.ts`.
- **Incohérences conservées telles quelles** (aucun changement visuel à cette étape) et signalées par un commentaire « À VALIDER AVEC LE CLIENT » dans `site.ts` : l'adresse du footer (« Centre-ville, Oran ») et le résumé « 12h00 - 23h00, ouvert tous les jours » de la page Contact, qui contredit le vendredi 18h00 - 23h00.
- Vérifié : rendu identique avant/après sur les 6 routes, en 375 px et en 1280 px, et pour chacune des 10 catégories du menu (texte, liens, positions et styles calculés de chaque élément). `index.html` généré identique à l'octet près, hors hash des fichiers.

## Suivi — Étape 3 : pipeline photos et images responsives

- **Dossier `photos/`** (originaux) : `menu/` (une photo par catégorie, nommée par son `id`), `galerie/plats/`, `galerie/ambiance/`, `site/` (7 photos fixes : en-têtes de page, « Notre histoire », « Réservez votre table »). Procédure complète dans le README.
- **Conversion automatique** (`plugins/photos.ts`, plugin Vite + sharp) pendant `npm run dev` et `npm run build`, donc aussi sur Netlify : redressement EXIF, WebP 800 et 1200 px (qualité 75, jamais d'agrandissement), cache par contenu dans `node_modules/.cache/photos`. En dev, une photo déposée ou remplacée recharge la page. Build complet : ~40 s à froid, ~15 s ensuite.
- **Erreurs explicites** qui arrêtent le build (le site en ligne n'est jamais touché) : nom inconnu, deux photos pour la même catégorie, HEIC, mauvais dossier, photo obligatoire absente, fichier illisible. Testées une par une.
- **`<ResponsiveImage>`** partout : `srcset` 800/1200, `sizes`, `width`/`height`, `loading="lazy"` hors en-tête.
- **LCP** : la photo d'en-tête de la page ouverte est préchargée par un petit script dans `index.html` (`fetchpriority="high"`), avant le téléchargement du JS. Sans prérendu (décision de périmètre), c'est le seul moyen de rendre cette image découvrable tôt.
- **Doublons supprimés** de la galerie (`24` = `9`, `restaurant-interior` = `interior-1`), et détection automatique des doublons exacts à l'avenir. Les légendes techniques (`food1`, `IMG_1234`, `WhatsApp Image…`) ne sont plus affichées.
- **Poids des images au premier affichage, mobile 375 px** : accueil 1 114 → 233 Ko, `/menu` 488 → 170 Ko, `/galerie` 1 261 → 791 Ko, `/contact` 261 → 96 Ko, `/reservation` 170 → 68 Ko. `dist/` : 20 → 14 Mo.
- **Vérifié** : mise en page identique avant/après sur les 5 routes en 375 et 1280 px, et pour les 10 catégories du menu ; remplacement à chaud d'une photo (`Plats.JPG` à la place de `plats.webp`) en dev.
- **Bug trouvé sur Netlify et corrigé** : deux photos identiques converties en même temps écrivaient le même fichier de cache, ce qui l'abîmait (build du deploy preview en échec). Chaque contenu n'est plus converti qu'une fois par lancement, le cache est écrit de façon atomique, et un cache abîmé est régénéré.

- **Accueil, cause du LCP de 8,4 s** (trace PageSpeed) : l'élément LCP est le titre « Cuisine Italienne d'Exception », pas la photo plein écran (que Chrome ne retient pas). Il apparaissait en fondu, et un texte en fondu n'est compté qu'en fin de fondu : 0,8 s après le premier affichage. Pendant ce temps démarraient la carte Google Maps (~500 Ko de JS, malgré `loading="lazy"`, car Chrome charge les iframes très en avance) et d'autres requêtes, toutes comptées dans le LCP simulé. Corrections : titre sans fondu (il garde son glissement), carte montée seulement à 300 px de l'écran (`<MapEmbed>`, accueil et Contact).
- **Mesures PageSpeed mobile sur le deploy preview** (une mesure par page) :

  | Page | Avant (prod) | Après |
  |---|---|---|
  | `/` | 73, LCP 8,4 s | **97, LCP 1,7 s** |
  | `/menu` | 82, LCP 4,7 s | **95, LCP 2,6 s** |
  | `/galerie` | 87, LCP 3,8 s | **96, LCP 2,6 s** |

  Le deploy preview charge en plus la barre d'outils Netlify (~330 Ko de JS), absente en production : les chiffres réels devraient être au moins aussi bons.
- **Reste pour l'étape 5** : Google Fonts toujours chargées par `@import` (chaîne CSS → CSS Google → polices), `Cache-Control: max-age=0` sur les fichiers hashés, JS non découpé par page (~340 Ko inutilisés sur l'accueil).

## Suivi — Étape 4 : menu mobile

- **Barre des catégories réellement collante** (C1). Deux causes trouvées, pas une : `overflow-x: hidden` sur `<main>` **et** sur `body` (`index.css`), qui faisaient chacun de leur élément un conteneur de défilement. Remplacés par `overflow-x: clip` (`hidden` gardé en repli pour les navigateurs qui ne connaissent pas `clip`). Aucune page ne défile horizontalement à 375 px.
- **Rangée unique de puces qui défile horizontalement** : 57 px de haut à 360, 375 et 414 px (241 px avant, 4 rangées et une case vide). Sur ordinateur, grille 5 + 5. La puce choisie est centrée dans la rangée.
- **La barre suit la navbar**, qui se masque quand on descend et revient quand on remonte : la navbar publie sa hauteur (`--navbar-height`, `--navbar-offset`), la barre s'y colle (0 px navbar masquée, 73 px navbar visible).
- **Changement de catégorie** : si on était descendu dans la liste, retour au début de la nouvelle catégorie, titre à 16 px sous la barre. Affichage immédiat avec un fondu de 0,2 s (plus d'`AnimatePresence mode="wait"`, qui attendait la sortie de l'ancienne catégorie).
- **Boissons en liste compacte** « nom … prix » (N12) : automatique pour toute liste sans description. La précision entre parenthèses (« café avec mousse de lait ») passe en dessous, en gris. Les articles ne sont plus des `<h3>`, mais des `<li>`.
- **Types de pâtes visibles sur mobile** (N11), sous le titre de la catégorie.
- **Moins d'effets** (I10) : plus de `backdrop-blur` dans la page (23 éléments avant, il reste celui de la navbar, commune à tout le site), plus d'animation par plat ni d'animation horizontale. `<MotionConfig reducedMotion="user">` pour tout le site, et défilement doux désactivé si le téléphone demande moins d'animations.
- **Nettoyage** (N6) : `splitLabel` et `gridGapBefore` retirés de `menu.ts` (plus de case vide codée en dur). La photo de catégorie est un vrai bouton (« Agrandir la photo : … »).

## Suivi — Étape 5 : performance et infra

- **Cache** (C3) : `/assets/*` (fichiers hashés : JS, CSS, images, polices) en `public, max-age=31536000, immutable`. `index.html` et toutes les routes gardent le défaut Netlify `max-age=0, must-revalidate`. Pas de `Cache-Control` sur `/*` : Netlify fusionnerait les deux règles. Vérifié par `curl` sur le deploy preview.
- **En-têtes de sécurité** (I17, sans CSP) : `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` (caméra, micro, géolocalisation, paiement, USB coupés). Vérifiés sur toutes les réponses. Aucun secret dans le code, pas de source maps en production.
- **Polices auto-hébergées** (I9) : Inter et Playfair Display en version variable (`@fontsource-variable`, un fichier par police pour toutes les graisses), seulement le sous-ensemble « latin » téléchargé (48 + 38 Ko), préchargées depuis `index.html`. Plus aucune requête vers Google Fonts. L'italique de Playfair, jamais utilisé, n'est plus chargé.
- **Pages à la demande** (I8) : `React.lazy` pour Accueil, Réservation, Galerie, Contact et 404. `/menu` reste dans le JS principal, qui passe de 164 à 64 Ko (Réservation et son calendrier, 70 Ko, ne sont plus chargés par le QR code). `plugins/preload.ts` précharge depuis `index.html` le JS de la page ouverte, en même temps que le JS principal (vérifié dans la trace PageSpeed : tout démarre à la même milliseconde). Liste des pages dans `src/config/routes.ts`.
- **Après un nouveau déploiement**, un visiteur dont la page était ouverte demanderait un ancien fichier JS disparu : la page se recharge une fois (`src/lib/lazyPage.ts`). Testé en masquant un fichier.
- **Navbar** (I11) : un seul écouteur de scroll pour toute la vie du composant, passif, au plus un calcul par image. Comportement inchangé (masquée en descendant, visible en remontant).
- **Non fait** : `LazyMotion` (framer-motion reste chargé en entier, ~90 Ko gzip), hors du périmètre demandé pour cette étape.
- **Mesures PageSpeed mobile** (deploy preview) :

  | Page | Avant la refonte | Fin étape 4 | Fin étape 5 |
  |---|---|---|---|
  | `/` | 73, LCP 8,4 s | 97, LCP 1,7 s | **99, LCP 1,0 s** |
  | `/menu` | 82, LCP 4,7 s | 95, LCP 2,7 s | **99, LCP 1,9 s** |

## Suivi — Étape 6 : SEO (sans prérendu)

- **Adresse canonique** (C5) : `canonical` et `og:url` pointent vers `https://7-heavens.netlify.app` + le chemin de la page (`/menu`, `/galerie`…), y compris depuis le deploy preview. Ils sont posés par React (`src/components/PageMeta.tsx`) à chaque changement de page : `index.html` est le même fichier pour toutes les adresses, un canonical écrit en dur aurait déclaré toutes les pages comme copies de l'accueil. `/menu/` (avec barre finale) donne bien `…/menu`.
- **Titre et description par page** : `src/config/seo.ts`. La description de l'accueil est **celle d'origine, inchangée** (elle cite encore des pizzas, I3) : à réécrire avec le nouveau contenu du client. Les autres pages ont une description courte et factuelle.
- **Image d'aperçu et icônes** (C5) : plus rien chez Lovable. `og-image.jpg` 1200 × 630 (logo sur fond noir, 14 Ko), `favicon.ico` (aile du logo, 16 et 32 px), `apple-touch-icon.png` 180 px, `icon-192.png`. Générées depuis `src/assets/logo.webp`. Pas de 512 px : sans PWA, rien ne l'utilise.
- **JSON-LD** : un bloc `Restaurant` (adresse, téléphone, email, horaires avec le vendredi 18h–23h, réseaux, gamme de prix calculée depuis la carte) et sa carte `Menu` (10 sections, 96 plats avec leur prix en DZD), générés au build depuis `site.ts` et `menu.ts`. Quand le client change la carte, le JSON-LD suit tout seul. Il ajoute 17 Ko au HTML (3 Ko compressé).
- **`sitemap.xml`** généré au build (les 5 pages), référencé dans `robots.txt` (simplifié : une seule règle pour tous les robots).
- **404 en français** : page « Page introuvable » avec la navbar, le footer et deux boutons (menu, accueil), `noindex`, sans canonical. Limite sans prérendu : Netlify répond toujours **200** (règle SPA). Un vrai code 404 demanderait de lister les 5 pages dans `netlify.toml` : non fait, pour ne prendre aucun risque sur la règle qui sert `/menu`.
- **Limite connue sans prérendu** : les robots qui n'exécutent pas le JavaScript (aperçus WhatsApp, Facebook) voient le titre, la description et l'image de l'accueil, quelle que soit la page partagée. Google, lui, exécute le JavaScript et voit les bonnes balises.

## Suivi — Étape 7 : bugs et accessibilité

- **Calendrier** (I6) : jours passés grisés et non cliquables, impossible de remonter aux mois précédents, jours d'un autre mois masqués. Aujourd'hui est grisé quand il ne reste plus de créneau.
- **Créneaux calculés depuis les horaires du jour** (I6, `src/lib/openingHours.ts`, lus dans `site.ts`) : toutes les 30 min de l'ouverture à la fermeture moins 1 h. Lundi : 12:00 → 22:00 (21 créneaux) ; **vendredi : 18:00 → 22:00** (9 créneaux) ; plus de « 23:00 ». Le jour même, seulement à partir de maintenant + 1 h. Rien ne s'affiche avant le choix d'une date (« Choisissez d'abord une date »), puis le jour et ses horaires (« Vendredi 18 décembre · 18h00 - 23h00 »). Une heure choisie qui n'existe pas le nouveau jour est effacée, et l'heure est revérifiée à l'envoi. Si le client change ses horaires dans `site.ts`, les créneaux suivent.
- **Débordement de Réservation** (I7) : plus aucun élément ne dépasse à 360 px (marges de la carte et du calendrier réduites sur mobile, `min-w-0` sur les colonnes). Les champs ont maintenant de vrais labels, et l'autocomplétion du nom et du téléphone.
- **Lightbox** (I12, `src/components/Lightbox.tsx`, une seule pour le menu et la galerie) : `role="dialog"`, fermeture par Échap, par le bouton ou par le fond, focus gardé dans la fenêtre puis rendu à la photo d'origine, page bloquée derrière. Les photos de la galerie sont devenues des boutons, accessibles au clavier.
- **Menu mobile** (I12) : bouton « Ouvrir le menu » / « Fermer le menu » avec `aria-expanded`, menu en `role="dialog"`, Échap pour fermer, Tab qui reste dans le menu, page bloquée derrière, réseaux sociaux nommés et cibles de 48 px. Comportement commun : `src/lib/useDialog.ts`.
- **Footer** (I13, N13) : téléphone (`tel:`) et email (`mailto:`) cliquables, réseaux sociaux en 44 px, titres `h4` → `h2` (même apparence). L'adresse « Centre-ville » reste à valider avec le client (I2).
- **Bouton WhatsApp flottant** (I14) : même lien que les formulaires (`api.whatsapp.com/send`), ouvert dans le même onglet (navigateurs intégrés d'Instagram et TikTok), message déjà tapé « Bonjour 7 Heavens, », marge pour l'encoche iPhone. Le footer a 96 px de marge en bas sur mobile : le bouton ne cache plus le copyright.
- **Contraste et audits Lighthouse** : copyright du footer passé de gris 500 (3,8:1) à gris 400 (7,6:1), jours hors du mois retirés du calendrier, ordre des titres corrigé (footer, cartes de Contact), libellés en français sur les boutons de navigation des avis et du calendrier, zone de toucher de 24 px pour les points des avis (seulement leur accessibilité : le contenu des avis n'a pas changé).
- **Hero de l'accueil** (N13) : `h-screen` → `h-[100svh]`, la hauteur ne saute plus quand la barre d'adresse du téléphone apparaît.
- **Non fait, en attente du client** : témoignages, chiffres « 1000+ clients », horaires contradictoires de la carte Contact (I2), adresse du footer.

- **Mesures PageSpeed mobile, fin de la refonte** (adresse figée du déploiement de l'étape 7, sans l'outil de relecture que Netlify injecte dans les deploy previews : cet outil s'affiche avant la page et fausse le LCP de l'accueil sur l'adresse `deploy-preview-1`) :

  | Page | Avant la refonte | Fin étape 7 | Accessibilité |
  |---|---|---|---|
  | `/` | 73, LCP 8,4 s | **100, LCP 0,9 s** | 100 |
  | `/menu` | 82, LCP 4,7 s | **99, LCP 1,9 s** | 100 |
  | `/reservation` | — | **99, LCP 1,9 s** | 100 (93 avant) |
  | `/galerie` | 87, LCP 3,8 s | **99, LCP 1,8 s** | 100 |
  | `/contact` | — | **99, LCP 1,9 s** | 100 (95 avant) |

## Suivi — Étape 8 : nouvelle carte du client

- **Carte** : `src/data/menu.ts` reprend la carte nettoyée du client (fichier `menu-7heavens-final.md`, non versionné) : 7 catégories de plats, 48 plats, noms, prix et descriptions à l'identique. Boissons inchangées (45 boissons, mêmes prix), orthographe corrigée.
- **Raviolis supprimés** : catégorie, photo de catégorie, 7 photos de la galerie (4 nommées `raviolis-*` et 3 numérotées : `8`, `13`, `14`, vérifiées à l'œil). Le JSON-LD et le sitemap suivent tout seuls. Plus aucune occurrence de « ravioli » dans le projet.
- **Note sous Pâtes supprimée.**
- **Description SEO de l'accueil réécrite** (I3 réglé) : plus de pizzas. Mot-clé « pizzeria oran » retiré.
- **Textes corrigés** : horaires de l'accueil (« Ouvert », vendredi le soir uniquement au lieu de « service continu le week-end »), footer, Contact, Galerie, Réservation, texte alternatif du hero.
- **Photos de catégorie à remplacer** : `plats` (côtelettes d'agneau, retirées de la carte) et `bruschetta` (bruschetta pêche-feta, retirée de la carte).

*Étapes 0 à 8 faites. Rien n'est mergé : la production reste sur main@678207d jusqu'à ta validation.*
