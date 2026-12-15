/**
 * Pages chargées en différé (React.lazy), par route. /menu n'y est pas : la page du QR code
 * est dans le JS principal. Lu aussi par vite.config.ts (préchargement) : ne rien importer ici.
 */
export const lazyRoutes = {
  "/": "src/pages/Index.tsx",
  "/reservation": "src/pages/Reservation.tsx",
  "/galerie": "src/pages/Galerie.tsx",
  "/contact": "src/pages/Contact.tsx",
} as const;
