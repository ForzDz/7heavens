import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
import Lightbox, { type LightboxImage } from "@/components/Lightbox";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { menu, formatPrice, type MenuCategory, type MenuItem } from "@/data/menu";

import { menuPhotos, sitePhotos } from "virtual:photos";
import ResponsiveImage from "@/components/ResponsiveImage";

// La carte (plats, prix) se modifie dans src/data/menu.ts, les photos dans photos/menu.

/** Plat avec description : nom et prix sur la même ligne de base, description dessous, filet entre les plats. */
const MenuItemRow = ({ item }: { item: MenuItem }) => (
  <li className="border-b border-border py-5">
    <div className="flex items-baseline gap-4">
      <h3 className="min-w-0 flex-1 font-serif text-lg font-semibold leading-snug text-foreground sm:text-xl">
        {item.name}
      </h3>
      <span className="price text-[15px] sm:text-base">{formatPrice(item.price)}</span>
    </div>
    {item.description && (
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
        {item.description}
      </p>
    )}
  </li>
);

/** « Macchiato (café avec mousse de lait) » → nom + précision affichée plus discrètement. */
const splitName = (name: string) => {
  const match = name.match(/^(.+?)\s*\((.+)\)$/);
  return match ? { main: match[1], detail: match[2] } : { main: name, detail: "" };
};

/** Liste sans descriptions (boissons) : une ligne par article, nom … prix. */
const CompactList = ({ items }: { items: MenuItem[] }) => (
  <ul className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-16">
    {items.map((item) => {
      const { main, detail } = splitName(item.name);
      return (
        <li key={item.name} className="flex items-baseline gap-3 border-b border-border py-3.5">
          <span className="min-w-0 leading-snug text-foreground">
            {main}
            {detail && (
              <span className="block text-sm text-muted-foreground">
                {/* Coupure de ligne permise après chaque « / » (caramel/chocolat/vanille…). */}
                {detail.replace(/\//g, "/\u200B")}
              </span>
            )}
          </span>
          <span aria-hidden="true" className="min-w-4 flex-1 border-b border-dotted border-cream/20" />
          <span className="price text-[15px]">{formatPrice(item.price)}</span>
        </li>
      );
    })}
  </ul>
);

/** Cartes pour les plats décrits, liste compacte quand aucun article n'a de description. */
const ItemList = ({ items }: { items: MenuItem[] }) =>
  items.every((item) => !item.description) ? (
    <CompactList items={items} />
  ) : (
    <ul className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-16">
      {items.map((item) => (
        <MenuItemRow key={item.name} item={item} />
      ))}
    </ul>
  );

const CategoryChip = ({
  category,
  isActive,
  onClick,
}: {
  category: MenuCategory;
  isActive: boolean;
  onClick: (chip: HTMLButtonElement) => void;
}) => (
  <button
    type="button"
    aria-pressed={isActive}
    onClick={(event) => onClick(event.currentTarget)}
    className={`inline-flex h-10 shrink-0 snap-start items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      isActive
        ? "border-gold bg-gold text-background"
        : "border-border text-cream/80 hover:border-cream/40 hover:text-cream"
    }`}
  >
    {category.title}
  </button>
);

const cssPixels = (name: string) =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;

const Menu = () => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(menu[0]?.id ?? "");
  const [selectedImage, setSelectedImage] = useState<LightboxImage | null>(null);
  const chipsBarRef = useRef<HTMLElement>(null);
  const chipsRowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const category = menu.find((cat) => cat.id === activeCategoryId);
  const photo = category ? menuPhotos[category.id] : undefined;
  const categoryIndex = menu.findIndex((cat) => cat.id === activeCategoryId);
  const itemCount = category
    ? category.items.length + (category.subcategories ?? []).reduce((n, sub) => n + sub.items.length, 0)
    : 0;

  const selectCategory = (id: string, chip: HTMLButtonElement) => {
    setActiveCategoryId(id);

    // La puce choisie est centrée dans la rangée (utile quand elle était à moitié visible).
    const row = chipsRowRef.current;
    if (row && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
    }

    // Si on était déjà descendu dans la liste, on revient au début de la nouvelle catégorie,
    // juste sous la barre collante. En remontant, la navbar réapparaît : on compte sa hauteur.
    const bar = chipsBarRef.current;
    const list = listRef.current;
    if (!bar || !list) return;
    if (list.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) {
      const top = list.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - cssPixels("--navbar-height") - 16;
      window.scrollTo({ top, behavior: "instant" });
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pb-14 pt-28 sm:pb-20 sm:pt-36">
        <div className="absolute inset-0">
          <ResponsiveImage
            priority
            photo={sitePhotos.menu}
            alt="Intérieur du restaurant"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--background))_0%,hsl(var(--background)/0.75)_45%,hsl(var(--background)/0.6)_100%)]" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="container-custom relative z-10 px-5 sm:px-6 lg:px-8"
        >
          <p className="eyebrow mb-4">La carte</p>
          <h1 className="font-serif text-[2.5rem] font-semibold leading-[1.05] text-cream sm:text-6xl md:text-7xl">
            Notre <em className="font-normal italic text-gold">menu</em>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
            Des ingrédients frais, des recettes authentiques et une passion pour l'excellence culinaire.
          </p>
        </motion.div>
      </section>

      {/* Catégories : une rangée qui défile horizontalement sur mobile, collée sous la navbar.
          top suit la navbar, qui se masque quand on descend et revient quand on remonte. */}
      <nav
        ref={chipsBarRef}
        aria-label="Catégories du menu"
        className="sticky z-30 border-b border-border bg-background py-3 transition-[top] duration-300 ease-in-out"
        style={{ top: "var(--navbar-offset, 0px)" }}
      >
        <div className="container-custom px-5 sm:px-6 lg:px-8">
          <div
            ref={chipsRowRef}
            className="scrollbar-hide -mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
          >
            {menu.map((cat) => (
              <CategoryChip
                key={cat.id}
                category={cat}
                isActive={activeCategoryId === cat.id}
                onClick={(chip) => selectCategory(cat.id, chip)}
              />
            ))}
          </div>
        </div>
      </nav>

      {/* Catégorie affichée */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div ref={listRef} className="container-custom px-5 sm:px-6 lg:px-8">
          {category && (
            <motion.div
              key={category.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <header className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
                <div>
                  <p className="eyebrow mb-2 tabular-nums">
                    {String(categoryIndex + 1).padStart(2, "0")} / {String(menu.length).padStart(2, "0")}
                  </p>
                  <h2 className="font-serif text-3xl font-semibold text-foreground sm:text-4xl">{category.title}</h2>
                </div>
                <p className="pb-1 text-sm tabular-nums text-muted-foreground">
                  {itemCount} {category.id.startsWith("boissons") ? "boissons" : "plats"}
                </p>
              </header>

              {category.note && <p className="-mt-4 mb-8 text-sm italic text-muted-foreground">{category.note}</p>}

              {/* Photo de la catégorie, agrandissable */}
              {photo && (
                <button
                  type="button"
                  aria-label={`Agrandir la photo : ${category.title}`}
                  className="group relative mb-8 block w-full overflow-hidden rounded-lg bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mb-12"
                  onClick={() => setSelectedImage({ src: photo.src, alt: category.title })}
                >
                  <div className="h-60 w-full sm:h-80 md:h-96">
                    <ResponsiveImage
                      photo={photo}
                      sizes="(min-width: 1280px) 1216px, 100vw"
                      alt={category.title}
                      className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] ${category.imageFit === "contain" ? "object-contain" : "object-cover"}`}
                    />
                  </div>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1.5 text-xs font-medium text-cream">
                    <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                    Agrandir
                  </span>
                </button>
              )}

              <div className="space-y-12">
                {category.items.length > 0 && <ItemList items={category.items} />}
                {category.subcategories?.map((sub) => (
                  <div key={sub.title}>
                    <h3 className="mb-2 font-serif text-xl italic text-gold sm:text-2xl">{sub.title}</h3>
                    <ItemList items={sub.items} />
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <Footer />

      <Lightbox image={selectedImage} onClose={() => setSelectedImage(null)} />
    </main>
  );
};

export default Menu;
