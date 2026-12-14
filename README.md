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
| Plats, descriptions, prix, catégories, photo de chaque catégorie | `src/data/menu.ts` |
| Téléphone, WhatsApp, email, adresse, horaires, réseaux sociaux, URL du site | `src/config/site.ts` |

Ce sont les deux seuls fichiers à toucher pour mettre à jour le contenu. Les prix sont des nombres en dinars (`1500` s'affiche « 1500 DA »). `index.html` (balises meta) reprend aussi le téléphone et l'adresse de `site.ts` au moment du build.

## Structure

```
src/
  data/menu.ts     La carte (source unique)
  config/site.ts   Les infos du restaurant (source unique)
  lib/whatsapp.ts  Liens WhatsApp (bouton flottant, réservation, contact)
  pages/           Une page par route (Index, Menu, Reservation, Galerie, Contact, NotFound)
  components/      Sections et éléments partagés (Navbar, Footer, Hero…)
  components/ui    Composants de base (button, calendar, toast)
  hooks/           use-toast
  assets/          Images (WebP)
public/            Fichiers servis tels quels (favicon, robots.txt)
```

L'audit complet du projet et le plan de refonte sont dans [AUDIT.md](AUDIT.md).
