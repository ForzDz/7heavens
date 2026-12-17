import type { Plugin } from "vite";
import type { MenuCategory, MenuItem } from "../src/data/menu";
import type { PageMeta } from "../src/config/seo";
import type { site as Site } from "../src/config/site";

interface Options {
  site: typeof Site;
  pages: Record<string, PageMeta>;
  menu: MenuCategory[];
}

const MARKER = "<!-- seo:head -->";

const DAYS: Record<string, string> = {
  LUNDI: "Monday", MARDI: "Tuesday", MERCREDI: "Wednesday", JEUDI: "Thursday",
  VENDREDI: "Friday", SAMEDI: "Saturday", DIMANCHE: "Sunday",
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** JSON dans un <script> : rien ne doit pouvoir fermer la balise. */
const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** "12h00 - 23h00" → ["12:00", "23:00"]. */
const parseRange = (range: string) => {
  const times = range.match(/\d{1,2}h\d{2}/g);
  if (!times || times.length !== 2) throw new Error(`[seo] Horaire illisible dans site.ts : "${range}"`);
  return times.map((t) => t.replace("h", ":").padStart(5, "0"));
};

const menuItem = ({ name, description, price }: MenuItem) => ({
  "@type": "MenuItem",
  name,
  ...(description ? { description } : {}),
  offers: { "@type": "Offer", price: String(price), priceCurrency: "DZD" },
});

/** Données structurées schema.org : le restaurant et sa carte, générées depuis site.ts et menu.ts. */
const structuredData = ({ site, menu }: Options) => {
  const byRange = new Map<string, string[]>();
  for (const { day, time } of site.hours) {
    const dayName = DAYS[day];
    if (!dayName) throw new Error(`[seo] Jour inconnu dans site.ts : "${day}"`);
    byRange.set(time, [...(byRange.get(time) ?? []), dayName]);
  }
  const prices = menu.flatMap((c) => [...c.items, ...(c.subcategories ?? []).flatMap((s) => s.items)]).map((i) => i.price);

  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${site.url}/#restaurant`,
    name: site.name,
    url: `${site.url}/`,
    image: `${site.url}/og-image.jpg`,
    telephone: site.phone.tel,
    email: site.email,
    servesCuisine: "Italienne",
    priceRange: `${Math.min(...prices)} – ${Math.max(...prices)} DA`,
    currenciesAccepted: "DZD",
    acceptsReservations: `${site.url}/reservation`,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.street}, ${site.address.district}`,
      addressLocality: site.address.city,
      addressCountry: "DZ",
    },
    openingHoursSpecification: [...byRange].map(([range, dayOfWeek]) => {
      const [opens, closes] = parseRange(range);
      return { "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes };
    }),
    sameAs: Object.values(site.social),
    hasMenu: {
      "@type": "Menu",
      name: `Menu du ${site.name}`,
      url: `${site.url}/menu`,
      inLanguage: "fr",
      hasMenuSection: menu.map((category) => ({
        "@type": "MenuSection",
        name: category.title,
        ...(category.items.length ? { hasMenuItem: category.items.map(menuItem) } : {}),
        ...(category.subcategories?.length
          ? {
              hasMenuSection: category.subcategories.map((sub) => ({
                "@type": "MenuSection",
                name: sub.title,
                hasMenuItem: sub.items.map(menuItem),
              })),
            }
          : {}),
      })),
    },
  };
};

/**
 * SEO sans prérendu :
 * - index.html reçoit le titre et la description de l'accueil (ce que voient les robots qui
 *   n'exécutent pas le JavaScript) et les données structurées schema.org (JSON-LD) ;
 * - sitemap.xml est généré au build avec les pages de src/config/seo.ts.
 * Titre, description, canonical et og:url de chaque page : src/components/PageMeta.tsx.
 */
export default function seo(options: Options): Plugin {
  const { site, pages } = options;

  return {
    name: "seo",
    transformIndexHtml(html) {
      if (!html.includes(MARKER)) throw new Error(`[seo] Repère ${MARKER} absent de index.html`);
      const home = pages["/"];
      const head = [
        `<title>${escapeHtml(home.title)}</title>`,
        `<meta name="description" content="${escapeHtml(home.description)}" />`,
        `<script type="application/ld+json">${scriptJson(structuredData(options))}</script>`,
      ].join("\n    ");
      return html.replace(MARKER, () => head);
    },
    generateBundle() {
      const urls = Object.keys(pages)
        .map((path) => `  <url><loc>${site.url}${path === "/" ? "/" : path}</loc></url>`)
        .join("\n");
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}
