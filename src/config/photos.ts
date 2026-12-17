/**
 * Emplacements fixes des photos du site : chaque nom correspond à un fichier de photos/site.
 * Pour changer une photo, remplace le fichier ; ce fichier-ci ne bouge pas.
 */
export const sitePhotoNames = [
  "accueil", // en-tête de l'accueil
  "histoire", // accueil, section « Notre histoire »
  "invitation", // accueil, fond de « Réservez votre table »
  "menu", // en-tête de /menu
  "reservation", // en-tête de /reservation
  "galerie", // en-tête de /galerie
  "contact", // en-tête de /contact
] as const;

export type SitePhotoName = (typeof sitePhotoNames)[number];

/** Photo affichée en haut de chaque page : préchargée dès l'ouverture. */
export const heroByRoute: Record<string, SitePhotoName> = {
  "/": "accueil",
  "/menu": "menu",
  "/reservation": "reservation",
  "/galerie": "galerie",
  "/contact": "contact",
};
