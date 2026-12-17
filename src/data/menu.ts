/**
 * Carte du restaurant : source unique des plats, descriptions et prix.
 *
 * - L'ordre des catégories ici = l'ordre des boutons sur /menu.
 * - Une liste sans aucune description (ex. boissons) s'affiche en liste compacte « nom … prix ».
 * - `id` : identifiant technique stable (ne pas le traduire ni le changer à la légère).
 *   C'est aussi le nom de la photo : `photos/menu/<id>.jpg` (voir README).
 * - `price` : en dinars, nombre entier (affiché "1500 DA" par formatPrice).
 *
 * Ce fichier est aussi lu par vite.config.ts : ne rien importer ici.
 */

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
  /** Identifiant stable (slug), utilisé comme clé et comme nom de photo. */
  id: string;
  /** Nom affiché. */
  title: string;
  /** Emoji affiché sur le bouton et dans le titre. */
  icon: string;
  /** Cadrage de la photo. "contain" pour les visuels à ne pas recadrer (affiches, détourés). Défaut : "cover". */
  imageFit?: "cover" | "contain";
  /** Précision affichée sous le titre de la catégorie (optionnelle). */
  note?: string;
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
    items: [
      { name: "Steak Caprese", description: "300 g d'entrecôte, mozzarella, légumes sautés et pommes de terre.", price: 3800 },
      { name: "Filet de bœuf", description: "250 g de filet de bœuf, légumes sautés et sauce aux champignons.", price: 3700 },
      { name: "Poulet Piccata", description: "220 g de poulet, citron, persil, câpres et beurre.", price: 1700 },
      { name: "Poulet pané", description: "300 g de poulet, panure citronnée, câpres, persil et sauce aux champignons.", price: 1800 },
      { name: "Chicken Cacciatore", description: "300 g de pilons de poulet, oignon, ail, champignons, piment rouge et olives.", price: 1700 },
      { name: "Tuscan Fish", description: "300 g de poisson, sauce citronnée à la toscane.", price: 3000 },
      { name: "Fish with Lemon", description: "250 g de dorade, citron, câpres, persil et beurre.", price: 2800 },
      { name: "Pavé de saumon", description: "250 g de saumon, légumes sautés, risotto et sauce toscane.", price: 4800 },
      { name: "Wok de bœuf", description: "130 g de bœuf, poivrons rouges et verts, sauce soja, miel, graines de sésame, tomates cerises, oignon et persil.", price: 2200 },
      { name: "Wok de poulet", description: "120 g de poulet, poivrons rouges et verts, sauce soja, miel, graines de sésame, tomates cerises, oignon et persil.", price: 1900 },
    ],
  },
  {
    id: "pates",
    title: "Pâtes",
    icon: "🍝",
    items: [
      { name: "Spaghetti all'Arrabbiata", description: "Sauce tomate, ail, huile d'olive, flocons de piment et parmesan.", price: 1000 },
      { name: "Chicken Tuscan Pasta", description: "Poulet, sauce toscane, basilic, tomates cerises et parmesan.", price: 1800 },
      { name: "Linguine Garlic Seafood", description: "Ail, 50 g de crevettes, 50 g de calamars, 50 g de moules, tomates cerises et parmesan.", price: 2200 },
      { name: "Linguine bolognaise", description: "100 g de viande hachée, sauce tomate et parmesan.", price: 1600 },
      { name: "Spaghetti Puttanesca with Tuna Tataki", description: "100 g de thon tataki à la crème de sésame, câpres, olives, herbes aromatiques et parmesan.", price: 1900 },
      { name: "Penne à l'aubergine", description: "Aubergine, tomates cerises, basilic, oignon, ail et parmesan.", price: 1000 },
      { name: "Linguine aux crevettes", description: "120 g de crevettes, sauce pesto au basilic et parmesan.", price: 2000 },
      { name: "Spaghetti Aglio, Olio e Peperoncino", description: "Huile d'olive, ail, piment et parmesan.", price: 800 },
      { name: "Tagliatelle au saumon", description: "120 g de saumon, crème fraîche et sauce tomate, tomates cerises, basilic et parmesan.", price: 2700 },
      { name: "Tagliatelle au bœuf", description: "120 g de bœuf, oignon, tomates cerises, basilic et parmesan.", price: 1900 },
    ],
  },
  {
    id: "entrees",
    title: "Entrées",
    icon: "🥗",
    items: [
      { name: "Avocado Caprese Salad", description: "Avocat, mozzarella, tomates cerises, pistaches, pesto, basilic et oignon.", price: 1600 },
      { name: "Agrumes, avocat et grenade", description: "Orange, citron, avocat, feta et huile de pesto.", price: 1100 },
      { name: "Steak Tagliata", description: "120 g de bœuf, roquette, tomates cerises et parmesan.", price: 1800 },
      { name: "Healthy Mediterranean", description: "Avocat, concombre, olives, tomates cerises, feta, houmous et pesto.", price: 1800 },
      { name: "Hummus", description: "Pois chiches, poivron, concombre, oignon, persil et huile de pesto.", price: 1300 },
      { name: "Caesar Salad", description: "Laitue romaine, poulet pané, tomates cerises, parmesan, œufs et sauce César.", price: 1300 },
      { name: "Burrata", description: "Fruits de saison, tomates cerises et sauce pesto.", price: 2200 },
    ],
  },
  {
    id: "bruschetta",
    title: "Bruschetta",
    icon: "🍞",
    items: [
      { name: "Mushroom & Ricotta Crostini", description: "Pain toasté, champignons et ricotta.", price: 1200 },
      { name: "Beef Crostini with Parmesan Cream", description: "Pain toasté, tranches de bœuf et crème de parmesan.", price: 1400 },
      { name: "Stracciatella & Tomates confites", description: "Pain toasté, stracciatella, tomates confites et sauce pesto.", price: 1700 },
    ],
  },
  {
    id: "risotto",
    title: "Risotto",
    icon: "🍚",
    items: [
      { name: "Risotto Steak & Mushroom", description: "300 g de risotto, 120 g de bœuf, champignons et parmesan.", price: 1900 },
      { name: "Risotto stracciatella", description: "300 g de risotto, 170 g de stracciatella et pesto.", price: 2200 },
      { name: "Risotto Saumon", description: "300 g de risotto, 120 g de saumon, sauce rosée et parmesan.", price: 2700 },
      { name: "Risotto aux crevettes", description: "300 g de risotto, 100 g de crevettes, crème et parmesan.", price: 2200 },
      { name: "Risotto Salsiccia e Zafferano", description: "300 g de risotto, 50 g de salsiccia, safran et parmesan.", price: 1500 },
    ],
  },
  {
    id: "sandwich",
    title: "Sandwich",
    icon: "🥪",
    imageFit: "contain",
    items: [
      { name: "Italian Beef with Caramelized Onions", description: "Pain de seigle, 100 g de steak, oignons caramélisés, tomates confites, basilic, gruyère et sauce pesto.", price: 1600 },
      { name: "Steak au Cheddar BBQ", description: "Pain de seigle, 100 g de steak, roquette, poivron, tomates confites, cheddar et sauce BBQ.", price: 1500 },
      { name: "Philly Cheese Steak", description: "Pain complet, 120 g de steak haché, gouda, champignons, laitue, tomate et oignons caramélisés.", price: 1200 },
      { name: "Buffalo Chicken", description: "Pain ciabatta, 120 g de poulet pané, cheddar, laitue, tomate et sauce au fromage.", price: 1000 },
      { name: "Caprese Sandwich", description: "Pain ciabatta, 100 g de mozzarella, tomate et pesto au basilic.", price: 1500 },
      { name: "Chicken Parmigiana", description: "Pain ciabatta, 150 g de poulet pané, salade, tomates, sauce tomate et fromage gratiné.", price: 1200 },
    ],
  },
  {
    id: "burger",
    title: "Burger",
    icon: "🍔",
    imageFit: "contain",
    items: [
      { name: "La Présidentielle", description: "2 steaks de 200 g, cheddar, laitue, cornichons, oignons caramélisés et sauce tartare.", price: 1500 },
      { name: "Classic Cheeseburger", description: "120 g de viande hachée, gouda, laitue, tomate, oignon, cornichons et sauce tartare.", price: 1000 },
      { name: "Spicy Burger", description: "120 g de viande hachée, cheddar, piment, basilic et sauce piquante.", price: 1000 },
      { name: "Mushroom Burger", description: "120 g de viande hachée, gruyère, champignons, oignons caramélisés, laitue et sauce à l'ail.", price: 1100 },
      { name: "Buffalo Burger", description: "120 g de poulet pané, gouda, laitue, tomate et sauce au fromage.", price: 900 },
      { name: "Fish Burger", description: "100 g de filet de poisson, avocat, basilic, oignon et sauce tartare.", price: 1700 },
      { name: "Barbecue Chicken Burger", description: "120 g de poulet, laitue, tomate, cornichons, oignon et sauce BBQ.", price: 800 },
    ],
  },
  {
    id: "boissons-chaudes",
    title: "Boissons Chaudes",
    icon: "☕",
    imageFit: "contain",
    items: [],
    subcategories: [
      {
        title: "Café",
        items: [
          { name: "Café machine", price: 250 },
          { name: "Café capsule", price: 300 },
          { name: "Macchiato (café avec mousse de lait)", price: 300 },
          { name: "Café bombón (café avec lait concentré)", price: 350 },
          { name: "Café aromatisé (caramel/chocolat/vanille/noisette/caramel beurre salé)", price: 350 },
          { name: "Café latte (café au lait)", price: 350 },
          { name: "Cortado (double espresso au lait)", price: 400 },
          { name: "Cappuccino", price: 400 },
          { name: "Latte macchiato aromatisé (caramel/chocolat/vanille/noisette/caramel beurre salé)", price: 450 },
        ],
      },
      {
        title: "Chocolat & Thé",
        items: [
          { name: "Chocolat chaud", price: 450 },
          { name: "Chocolat viennois (extra chocolat avec crème chantilly)", price: 500 },
          { name: "Mochaccino (cappuccino avec chocolat et crème chantilly)", price: 550 },
          { name: "Thé infusion", price: 200 },
          { name: "Supplément (sirop/chantilly/chocolat)", price: 100 },
        ],
      },
    ],
  },
  {
    id: "boissons-fraiches",
    title: "Boissons Fraîches",
    icon: "🍹",
    imageFit: "contain",
    items: [],
    subcategories: [
      {
        title: "Boissons de base",
        items: [
          { name: "Eau minérale", price: 100 },
          { name: "Eau gazeuse", price: 150 },
          { name: "Soda canette", price: 200 },
          { name: "Soda 1L", price: 300 },
          { name: "Menthe à l'eau (eau avec sirop de menthe)", price: 150 },
          { name: "Diabolo (eau gazeuse avec sirop de grenadine)", price: 200 },
        ],
      },
      {
        title: "Jus",
        items: [
          { name: "Jus pressé", price: 400 },
          { name: "Jus de fruits de saison", price: 550 },
          { name: "Mix (fruits de saison)", price: 600 },
        ],
      },
      {
        title: "Boissons glacées",
        items: [
          { name: "Café noir glacé", price: 300 },
          { name: "Latte macchiato glacé", price: 350 },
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
          { name: "Mojito (citron, menthe et guarana)", price: 750 },
          { name: "Mise (citron, menthe)", price: 500 },
          { name: "Classique (eau guarana)", price: 600 },
          { name: "Extra (fraise/fruits des bois/framboise/fruit de la passion/curaçao bleu)", price: 650 },
          { name: "Cuba (mojito avec coco)", price: 700 },
          { name: "Énergie (mojito avec boisson énergisante)", price: 850 },
        ],
      },
    ],
  },
];
