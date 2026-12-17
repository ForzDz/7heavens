# DESIGN.md — 7 Heavens

Contrat visuel du site. Toute couleur, taille de texte ou espacement utilisé dans le code vient d'ici.
Les valeurs vivent dans `src/index.css` (variables CSS) et `tailwind.config.ts`.

## 1. Direction

**« La carte du soir ».** Un restaurant italien haut de gamme à Oran, vu comme une carte imprimée posée
sur une table sombre : fond noir chaud, texte ivoire, un seul doré laiton, des filets fins plutôt que
des cartes et des ombres. Le luxe vient de la retenue : peu d'effets, une typographie soignée, de l'air.

À ne plus faire (héritage du gabarit Lovable) :
- dégradés dorés (`gold-gradient`, boutons en dégradé), halos et ombres lourdes (`shadow-xl`, `shadow-2xl`) ;
- barre drapeau italien répétée (`ItalianFlagBar`) ;
- émojis comme icônes (les catégories gardent leur `icon` dans `menu.ts`, il n'est plus affiché) ;
- animations décoratives sans rôle (indicateur de défilement qui rebondit, survol qui change la couleur
  d'un élément non cliquable).

## 2. Couleurs

| Rôle | Variable | HSL | Usage |
|---|---|---|---|
| Fond | `--background` | `30 14% 5%` | Fond de page, noir chaud |
| Surface | `--card` | `30 10% 8%` | Zones posées (rare) |
| Surface 2 | `--secondary` | `30 8% 11%` | Champs, puces inactives au survol |
| Texte | `--foreground` / `--cream` | `40 30% 93%` | Titres, noms des plats |
| Texte secondaire | `--muted-foreground` | `35 10% 64%` | Descriptions, légendes (contraste 7:1) |
| Filet | `--border` | `30 8% 17%` | Séparateurs 1 px |
| **Doré (unique)** | `--gold` = `--accent` = `--ring` | `38 45% 60%` | Prix, accents, bouton principal (contraste 8:1 sur le fond) |
| Doré survol | `--gold-light` | `38 50% 70%` | État survol du bouton principal seulement |

Un seul doré : pas de dégradé, pas de second jaune. Texte sur doré : `--background`.

## 3. Typographie

- **Playfair Display** (titres, noms des plats). Romain 600 pour les titres, *italique 400* pour un seul
  mot d'accent par titre, en doré.
- **Inter** (texte courant, prix, libellés). Prix en `tabular-nums`, graisse 500.

| Rôle | Mobile | Desktop | Style |
|---|---|---|---|
| Display (hero accueil) | 44 px | 96 px | Playfair 600, interlignage 1.05 |
| H1 de page | 40 px | 72 px | Playfair 600 |
| H2 de section | 30 px | 40 px | Playfair 600 |
| H3 (nom de plat) | 18 px | 20 px | Playfair 600 |
| Sous-titre de groupe | 20 px | 24 px | Playfair italique 400, doré |
| Surtitre (`.eyebrow`) | 12 px | 12 px | Inter 500, capitales, interlettrage 0.2em, doré |
| Corps | 16 px | 18 px | Inter 400, interlignage 1.6 |
| Description de plat | 14 px | 15 px | Inter 400, `--muted-foreground` |
| Prix | 15 px | 16 px | Inter 500, `tabular-nums`, doré |

## 4. Espacements et formes

- Grille de 4 px ; pas utilisés : 4, 8, 12, 16, 20, 24, 32, 48, 64, 96.
- Sections : 48 px mobile, 64 px tablette, 96 px desktop (`py-12 sm:py-16 lg:py-24`).
- Marges latérales : 20 px mobile (`px-5`), 24 px tablette, 32 px desktop ; largeur max 1280 px.
- Rayons : 8 px (`--radius`) pour photos et boutons, plein (`rounded-full`) pour les puces de catégorie.
- Ombres : aucune par défaut. La profondeur vient des filets et du contraste de surface.

## 5. Composants

- **Bouton principal `.btn-primary`** : fond doré plein, texte noir chaud, 48 px de haut, rayon 8 px.
  Survol : `--gold-light`. Pas de zoom ni de halo.
- **Bouton secondaire `.btn-secondary`** : filet ivoire 30 %, texte ivoire. Survol : filet doré.
- **Surtitre `.eyebrow`** : voir typographie.
- **Puce de catégorie** : 40 px de haut, pleine largeur de texte, filet `--border`. Active : fond doré,
  texte noir chaud.
- **Ligne de carte** : nom (Playfair) à gauche, prix (Inter doré) à droite sur la même ligne de base,
  description dessous, filet de 1 px entre les lignes. Pas de carte, pas de fond.
- **Ligne compacte** (boissons) : nom … points de conduite … prix.
- **Photo de catégorie** : rayon 8 px, sans ombre ni voile ; pastille « Agrandir » toujours visible
  (pas de survol sur mobile).
- **Hero** : photo plein cadre, un seul voile en dégradé vers le fond (lisibilité du texte), texte aligné
  à gauche et posé en bas de l'écran.

## 6. Mouvement

- Uniquement `transform` et `opacity`, 200–600 ms, courbe `cubic-bezier(0.22, 1, 0.36, 1)`.
- Le titre du hero (élément LCP) glisse sans fondu : jamais d'opacité 0 sur lui.
- Tout mouvement est coupé avec `prefers-reduced-motion: reduce`.

## 7. Accessibilité

- Contrastes : texte ≥ 7:1, doré ≥ 4.5:1 sur toutes les surfaces sombres.
- Cibles tactiles ≥ 44 px (puces 40 px de haut + 4 px d'espacement, boutons 48 px).
- Focus visible : anneau doré 2 px.
- PageSpeed mobile : performance ≥ 95 et accessibilité 100 sur `/`, `/menu`, `/galerie`.

## 8. Dette acceptée

- Les variables de couleur sont globales : le reste du site prend déjà le noir chaud et le doré, mais
  ses composants (dégradés, ombres, drapeau) ne sont restylés qu'après validation de la direction.
- L'italique de Playfair ajoute une police préchargée (39 Ko) pour le mot d'accent du hero.
