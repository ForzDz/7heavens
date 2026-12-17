/**
 * Informations du restaurant : source unique pour tout le site.
 *
 * Pour modifier le téléphone, l'adresse, les horaires ou les réseaux sociaux,
 * c'est ICI et nulle part ailleurs (index.html est aussi alimenté depuis ce fichier
 * au moment du build, voir vite.config.ts).
 *
 * Ce fichier ne doit importer ni image ni composant : il est aussi lu par vite.config.ts.
 */

export interface OpeningHours {
  /** Libellé affiché (en majuscules dans la section Horaires). */
  day: string;
  /** Plage horaire affichée, ex. "12h00 - 23h00". */
  time: string;
}

const MAPS_QUERY = "7+Heavens+12+Rue+Boudjellal+Ahmed+Oran";

export const site = {
  name: "7 Heavens",

  /** URL de production. /menu y est encodée dans le QR code imprimé : ne jamais la changer. */
  url: "https://7-heavens.netlify.app",

  phone: {
    /** Format lisible, affiché sur le site. */
    display: "+213 54 25 52 188",
    /** Format pour les liens tel: */
    tel: "+213542552188",
    /** Format pour WhatsApp (sans +). */
    whatsapp: "213542552188",
  },

  email: "7.heaven.bistro@gmail.com",

  address: {
    street: "12 Rue Boudjellal Ahmed",
    district: "Hai El Moudjahiddine",
    city: "Oran",
    country: "Algérie",
    // À VALIDER AVEC LE CLIENT : le footer affiche une adresse différente du reste du site.
    // Conservée telle quelle à l'étape 2 (aucun changement visuel), à unifier ensuite.
    footerLabel: "Centre-ville, Oran, Algérie",
  },

  maps: {
    /** Lien « Ouvrir dans Google Maps ». */
    searchUrl: `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`,
    /** Carte intégrée (iframe). */
    embedUrl: `https://maps.google.com/maps?q=${MAPS_QUERY}&t=&z=17&ie=UTF8&iwloc=&output=embed`,
  },

  social: {
    instagram: "https://www.instagram.com/7_heavens_restaurant/",
    facebook: "https://www.facebook.com/profile.php?id=61558946881607",
    tiktok: "https://www.tiktok.com/@7.heavens.restaur?lang=fr",
  },

  hours: [
    { day: "LUNDI", time: "12h00 - 23h00" },
    { day: "MARDI", time: "12h00 - 23h00" },
    { day: "MERCREDI", time: "12h00 - 23h00" },
    { day: "JEUDI", time: "12h00 - 23h00" },
    { day: "VENDREDI", time: "18h00 - 23h00" },
    { day: "SAMEDI", time: "12h00 - 23h00" },
    { day: "DIMANCHE", time: "12h00 - 23h00" },
  ] satisfies OpeningHours[],

  // À VALIDER AVEC LE CLIENT : ce résumé (carte « Horaires » de la page Contact)
  // contredit le vendredi 18h00 - 23h00 ci-dessus. Conservé tel quel à l'étape 2.
  hoursSummary: {
    range: "12h00 - 23h00",
    label: "Ouvert tous les jours",
  },
} as const;

/** Adresse complète sur une ligne : "12 Rue Boudjellal Ahmed, Hai El Moudjahiddine, Oran". */
export const fullAddress = `${site.address.street}, ${site.address.district}, ${site.address.city}`;
