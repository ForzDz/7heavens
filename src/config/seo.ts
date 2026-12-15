/**
 * Titre et description de chaque page (onglet du navigateur, résultats Google).
 * Lu par vite.config.ts (sitemap, balises de départ dans index.html) et par l'application
 * (mise à jour à chaque changement de page). Ne rien importer d'autre que ./site.
 */
import { site } from "./site";

export interface PageMeta {
  title: string;
  description: string;
}

export const pages: Record<string, PageMeta> = {
  "/": {
    title: "7 Heavens | Restaurant Italien Gastronomique à Oran",
    // Description d'origine, à réécrire avec le nouveau contenu du client (elle cite des pizzas).
    description: `Découvrez le 7 Heavens, restaurant italien de prestige à Oran. Pâtes fraîches, pizzas artisanales, et ambiance raffinée au ${site.address.street}. Réservez votre table maintenant.`,
  },
  "/menu": {
    title: "Menu | 7 Heavens, restaurant italien à Oran",
    description: "Consultez la carte et les prix du 7 Heavens, restaurant italien à Oran.",
  },
  "/reservation": {
    title: "Réservation | 7 Heavens, restaurant italien à Oran",
    description: "Réservez votre table au 7 Heavens, restaurant italien à Oran : choisissez la date et l'heure, la demande part sur WhatsApp.",
  },
  "/galerie": {
    title: "Galerie | 7 Heavens, restaurant italien à Oran",
    description: "Les plats et la salle du 7 Heavens, restaurant italien à Oran, en photos.",
  },
  "/contact": {
    title: "Contact | 7 Heavens, restaurant italien à Oran",
    description: `Adresse, téléphone, email et plan d'accès du 7 Heavens, ${site.address.street}, ${site.address.city}.`,
  },
};

/** Page inconnue : jamais indexée. */
export const notFoundMeta: PageMeta = {
  title: "Page introuvable | 7 Heavens",
  description: "Cette page n'existe pas. Retrouvez le menu, la réservation et le contact du 7 Heavens à Oran.",
};

/** "/menu/" ou "/menu?x=1" → "/menu". */
export const normalizePath = (path: string) => path.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
