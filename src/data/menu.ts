/**
 * Carte du restaurant : source unique des plats, descriptions et prix.
 *
 * - L'ordre des catégories ici = l'ordre des boutons sur /menu.
 * - `id` : identifiant technique stable (ne pas le traduire ni le changer à la légère).
 * - `price` : en dinars, nombre entier (affiché "1500 DA" par formatPrice).
 * - `image` : photo d'illustration de la catégorie (facultative).
 */
import cotelettesAgneau from "@/assets/cotelettes-agneau.webp";
import image12 from "@/assets/12.webp";
import stracciatella from "@/assets/stracciatella.webp";
import image11 from "@/assets/11.webp";
import raviolisBeef from "@/assets/raviolis-beef.webp";
import burger from "@/assets/burger.webp";
import boissonsChaudes from "@/assets/boisson-chaudes.webp";
import boissonsFraiches from "@/assets/boissons-fraiches.webp";
import sandwich from "@/assets/sandwich.webp";
import risottoPestoBurrata from "@/assets/risotto-pesto-burrata.webp";

export interface MenuItem {
  name: string;
  description?: string;
  /** Prix en dinars (DA). */
  price: number;
}

export interface MenuSubcategory {
  title: string;
  items: MenuItem[];
}

export interface MenuCategory {
  /** Identifiant stable (slug), utilisé comme clé. */
  id: string;
  /** Nom affiché. */
  title: string;
  /** Emoji affiché sur le bouton et dans le titre. */
  icon: string;
  /** Photo d'illustration de la catégorie. */
  image?: string;
  /** "contain" pour les visuels à ne pas recadrer (affiches, détourés). Défaut : "cover". */
  imageFit?: "cover" | "contain";
  /** Précision affichée à côté du titre (ex. types de pâtes). */
  note?: string;
  /** Libellé du bouton coupé sur deux lignes sur mobile (ex. "Boissons / Chaudes"). */
  splitLabel?: boolean;
  /** Case vide insérée avant ce bouton dans la grille des catégories. */
  gridGapBefore?: boolean;
  items: MenuItem[];
  subcategories?: MenuSubcategory[];
}

/** Affichage d'un prix : 1500 -> "1500 DA". */
export const formatPrice = (price: number): string => `${price} DA`;

export const menu: MenuCategory[] = [
  {
    id: "plats",
    title: "Plats",
    icon: "🍖",
    image: cotelettesAgneau,
    items: [
      { name: "Filet de bœuf", description: "Filet de bœuf tendre, cuisson au choix", price: 3500 },
      { name: "Lamb chops", description: "Côtelettes d'agneau, mashed potatoes", price: 2800 },
      { name: "Entrecôte", description: "Entrecôte grillée, cuisson au choix", price: 3200 },
      { name: "Pavé de saumon", description: "Pavé de saumon grillé, sauce citronnée", price: 4800 },
      { name: "Piccata", description: "Poulet, câpres, citron, persil", price: 1500 },
      { name: "Panne", description: "Poulet, sauce champignons, tagliatelles, citron", price: 1600 },
      { name: "Suprême de poulet à la crème", description: "Poulet, sauce champignons", price: 1800 },
      { name: "Poulet à la Toscane", description: "Poulet, basilic, tomates cerises", price: 1800 },
      { name: "Poulet Parmigiana", description: "Poulet pané, sauce tomate, mozzarella", price: 1800 },
      { name: "Wok de bœuf", description: "Bœuf, légumes, sauce soja, miel", price: 1900 },
      { name: "Wok de poulet", description: "Poulet, légumes, sauce soja, miel", price: 1600 },
    ],
  },
  {
    id: "pates",
    title: "Pâtes",
    icon: "🍝",
    image: image12,
    note: "Spaghetti – Tagliatelles – Penne – Linguine",
    items: [
      { name: "Pâtes bolognaises", description: "Sauce bolognaise maison, parmesan", price: 1400 },
      { name: "Pâtes aux crevettes", description: "Crevettes sautées, ail, huile d'olive", price: 1700 },
      { name: "Pâtes Alfredo aux champignons", description: "Sauce Alfredo crémeuse, champignons", price: 1600 },
      { name: "Pâtes fruits de mer", description: "Assortiment de fruits de mer frais", price: 2000 },
      { name: "Pâtes Burrata", description: "Burrata crémeuse, tomates cerises, basilic", price: 1600 },
      { name: "Pâtes Arrabiata", description: "Sauce tomate épicée, piment, ail", price: 900 },
      { name: "Pâtes au saumon frais", description: "Saumon frais, crème, aneth", price: 2500 },
      { name: "Pâtes thon et champignons", description: "Thon, champignons sautés, herbes", price: 1200 },
      { name: "Pâtes ricotta et légumes", description: "Ricotta crémeuse, légumes de saison", price: 1300 },
      { name: "Pâtes bœuf", description: "Émincé de bœuf, sauce au choix", price: 1700 },
      { name: "Spaghettis puttanesca", description: "Olives, câpres, tomates, anchois", price: 1400 },
    ],
  },
  {
    id: "entrees",
    title: "Entrées",
    icon: "🥗",
    image: stracciatella,
    items: [
      { name: "César", description: "Laitue, tomates cerises, croûtons, fromage, œufs, poulet", price: 1000 },
      { name: "Burrata", description: "Burrata, tomates cerises, fruits de saison, pesto", price: 1800 },
      { name: "Stracciatella", description: "Stracciatella, tomates cerises, pesto", price: 1600 },
      { name: "Houmous bowl", description: "Houmous, poivron, tomate, concombre, pois chiches, oignons", price: 1000 },
      { name: "Salade feta concombre", description: "Fromage feta, concombre, quinoa, menthe, radis", price: 1400 },
      { name: "Eggplant Caprese", description: "Aubergines grillées, mozzarella, tomate, basilic", price: 1200 },
      { name: "Healthy Mediterranean", description: "Tomates cerises, concombre, hummus, feta", price: 1100 },
    ],
  },
  {
    id: "bruschetta",
    title: "Bruschetta",
    icon: "🍞",
    image: image11,
    items: [
      { name: "Avocats champignons", description: "Avocat crémeux, champignons sautés, herbes fraîches", price: 1600 },
      { name: "Feta au fruit", description: "Feta émiettée, fruits de saison, miel", price: 1300 },
      { name: "Stracciatella au tomate confit", description: "Stracciatella crémeuse, tomates confites, basilic", price: 1500 },
    ],
  },
  {
    id: "raviolis",
    title: "Raviolis",
    icon: "🥟",
    image: raviolisBeef,
    items: [
      { name: "Poulet sauce champignon", description: "Raviolis farcis au poulet, sauce aux champignons", price: 1000 },
      { name: "Bœuf sauce crémeuse", description: "Raviolis au bœuf, sauce crémeuse onctueuse", price: 1200 },
      { name: "Crevettes sauce crémeuse safran citron", description: "Raviolis aux crevettes, safran et citron", price: 1400 },
    ],
  },
  {
    id: "risotto",
    title: "Risotto",
    icon: "🍚",
    image: risottoPestoBurrata,
    items: [
      { name: "Risotto au poulet", description: "Risotto crémeux, poulet grillé, parmesan", price: 1500 },
      { name: "Risotto aux crevettes", description: "Crevettes sautées, ail, persil", price: 1700 },
      { name: "Risotto pesto et burrata", description: "Pesto maison, burrata fondante", price: 1800 },
      { name: "Risotto au saumon", description: "Saumon frais, crème citronnée", price: 2500 },
    ],
  },
  {
    id: "sandwich",
    title: "Sandwich",
    icon: "🥪",
    image: sandwich,
    imageFit: "contain",
    items: [
      { name: "Philly cheese steak", description: "Viande hachée 120g, fromage gouda, champignons, laitue, tomate", price: 1000 },
      { name: "Steak au cheddar BBQ", description: "Steak, laitue, tomate, sauce BBQ, cheddar, poivron, oignon", price: 1300 },
      { name: "Italien beef", description: "Roquette, cornichon, oignon, sauce pesto, tomate confite", price: 1500 },
      { name: "Sandwich burrata", description: "Burrata, tomate confite, basilic, sauce pesto", price: 1500 },
      { name: "Sandwich poulet parmigiana", description: "Salade tomate, oignons, poulet parmigiana, mozzarella", price: 900 },
      { name: "Buffalo chicken", description: "Poulet pané, sauce fromagère, gouda, tomates", price: 800 },
    ],
  },
  {
    id: "burger",
    title: "Burger",
    icon: "🍔",
    image: burger,
    imageFit: "contain",
    items: [
      { name: "Buffalo chicken", description: "Poulet pané, gouda, sauce tartare, salade, tomate", price: 700 },
      { name: "Cheese burger", description: "120g de viande, sauce fromagère, cornichon, gouda, tomates confites, laitue", price: 800 },
      { name: "Mushrooms", description: "120g de viande hachée, laitue, champignons sautés, oignon rouge, tomate", price: 900 },
      { name: "La présidentiel", description: "240g de viande, laitue, cornichon maison, sauce BBQ, gruyère, fromage, oignon", price: 1400 },
      { name: "The Canadian", description: "120g de viande, gouda, laitue, oignon et champignons caramélisés, sauce tartare", price: 900 },
      { name: "Burger Heavens", description: "Beef 240g, tomate confite, cornichon, basilic, oignon, fromage gruyère, sauce tartare", price: 1600 },
    ],
  },
  {
    id: "boissons-chaudes",
    title: "Boissons Chaudes",
    icon: "☕",
    image: boissonsChaudes,
    imageFit: "contain",
    splitLabel: true,
    gridGapBefore: true,
    items: [],
    subcategories: [
      {
        title: "Café",
        items: [
          { name: "Café machine", price: 250 },
          { name: "Café capsue", price: 300 },
          { name: "Macchiato (café avec mousse de lait)", price: 300 },
          { name: "Café bonbón (café avec lait concentré)", price: 350 },
          { name: "Café aromatisé (caramel/chocolat/vanille/noisette/caramel beurre salé)", price: 350 },
          { name: "Café Latté (café au lait)", price: 350 },
          { name: "Cortado (double espresso au lait)", price: 400 },
          { name: "Cappuccino", price: 400 },
          { name: "Laté Macchiato aromatisé (caramel/chocolat/vanille/noisette/caramel beurre salé)", price: 450 },
        ],
      },
      {
        title: "Chocolat & Thé",
        items: [
          { name: "Chocolat chaud", price: 450 },
          { name: "Chocolat viennois (extra chocolat avec crème chantilly)", price: 500 },
          { name: "Mochaccino (cappuccino avec chocolat et crème chantilly)", price: 550 },
          { name: "Thé infusion", price: 200 },
          { name: "Supplément (Sirop/chantilly/chocolat)", price: 100 },
        ],
      },
    ],
  },
  {
    id: "boissons-fraiches",
    title: "Boissons Fraîches",
    icon: "🍹",
    image: boissonsFraiches,
    imageFit: "contain",
    splitLabel: true,
    items: [],
    subcategories: [
      {
        title: "Boissons de base",
        items: [
          { name: "Eau minérale", price: 100 },
          { name: "Eau gazeuse", price: 150 },
          { name: "Soda canette", price: 200 },
          { name: "Soda 1L", price: 300 },
          { name: "Menthe à l'eau (eau avec Sirop de menthe)", price: 150 },
          { name: "Diabolo (eau gazeuse avec Stroop grenadine)", price: 200 },
        ],
      },
      {
        title: "Jus",
        items: [
          { name: "Jus préssé", price: 400 },
          { name: "Jus de fruit de saison", price: 550 },
          { name: "Mix (fruits de saison)", price: 600 },
        ],
      },
      {
        title: "Boissons glacées",
        items: [
          { name: "Café noir glacé", price: 300 },
          { name: "Latte Macchiato glacé", price: 350 },
          { name: "Latte aromatisé glacé", price: 450 },
          { name: "Thé glacé", price: 450 },
        ],
      },
      {
        title: "Milkshakes",
        items: [
          { name: "Simple (chocolat/vanille/caramel/fraise/banane)", price: 500 },
          { name: "Fraise banane", price: 550 },
          { name: "Chocolat banane", price: 550 },
          { name: "Caramel beurre salé banane", price: 600 },
          { name: "Healthy (banane, mélasse de dattes, noix)", price: 700 },
        ],
      },
      {
        title: "Frappuccino",
        items: [
          { name: "Simple (chocolat/vanille/noisette/caramel)", price: 500 },
          { name: "Mix (3 saveurs)", price: 600 },
          { name: "Iced Mocha", price: 600 },
        ],
      },
      {
        title: "Cocktails & Mocktails",
        items: [
          { name: "Mocktail Piña colada (ananas, lait de coco)", price: 650 },
          { name: "Margarita (orange, citron, sucre roux)", price: 650 },
          { name: "Bora Bora (ananas, fruit de la passion, grenadine)", price: 700 },
          { name: "Paradise (mangue, ananas, framboise)", price: 750 },
          { name: "Mojito (à base de citron et menthe et guarana)", price: 750 },
          { name: "Mise (citron, menthe)", price: 500 },
          { name: "Classique (eau guarana)", price: 600 },
          { name: "Extra (fraise/fruits de bouji/framboise/fruits de la passion/bleu curaçao)", price: 650 },
          { name: "Cuba (mojito avec coco)", price: 700 },
          { name: "Energie (mojito avec boissons énergétiques)", price: 850 },
        ],
      },
    ],
  },
];
