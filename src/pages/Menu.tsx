import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ItalianFlagBar from "@/components/ItalianFlagBar";
import { menu, formatPrice, type MenuCategory, type MenuItem } from "@/data/menu";

import { menuPhotos, sitePhotos } from "virtual:photos";
import ResponsiveImage from "@/components/ResponsiveImage";

// La carte (plats, prix) se modifie dans src/data/menu.ts, les photos dans photos/menu.

/** Plat avec description : carte. */
const MenuItemCard = ({ item }: { item: MenuItem }) => (
  <div className="group relative bg-neutral-900/60 p-5 sm:p-6 rounded-xl border border-white/5 hover:border-gold/30 transition-colors duration-300 hover:bg-neutral-900/80">
    <div className="flex justify-between items-start gap-3 mb-3">
      <h3 className="font-serif text-lg sm:text-xl font-bold text-white group-hover:text-gold transition-colors duration-300 flex-1 min-w-0">
        {item.name}
      </h3>
      <span className="shrink-0 text-lg sm:text-xl font-serif font-bold text-gold whitespace-nowrap ml-2">
        {formatPrice(item.price)}
      </span>
    </div>

    <div className="h-px bg-gradient-to-r from-gold/60 via-gold/40 to-transparent mb-4" />

    {item.description && (
      <p className="text-gray-400 text-sm sm:text-base leading-relaxed font-light">
        {item.description}
      </p>
    )}
  </div>
);

/** « Macchiato (café avec mousse de lait) » → nom + précision affichée plus discrètement. */
const splitName = (name: string) => {
  const match = name.match(/^(.+?)\s*\((.+)\)$/);
  return match ? { main: match[1], detail: match[2] } : { main: name, detail: "" };
};

/** Liste sans descriptions (boissons) : une ligne par article, nom … prix. */
const CompactList = ({ items }: { items: MenuItem[] }) => (
  <ul className="bg-neutral-900/60 rounded-xl border border-white/5 divide-y divide-white/5">
    {items.map((item) => {
      const { main, detail } = splitName(item.name);
      return (
        <li key={item.name} className="flex items-baseline gap-3 px-4 sm:px-6 py-3">
          <span className="min-w-0 text-white leading-snug">
            {main}
            {detail && <span className="block text-sm text-gray-400 font-light">{detail}</span>}
          </span>
          <span aria-hidden="true" className="flex-1 min-w-4 border-b border-dotted border-white/15" />
          <span className="shrink-0 font-serif font-bold text-gold whitespace-nowrap">
            {formatPrice(item.price)}
          </span>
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
    <div className="flex flex-col gap-3 sm:gap-4">
      {items.map((item) => (
        <MenuItemCard key={item.name} item={item} />
      ))}
    </div>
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
    className={`shrink-0 snap-start inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full border-2 text-sm font-semibold whitespace-nowrap transition-colors duration-200 active:scale-95 ${
      isActive
        ? "bg-gold text-black border-gold shadow-lg shadow-gold/30"
        : "bg-neutral-900 text-white border-white/10 hover:border-gold/50 hover:bg-gold/10"
    }`}
  >
    <span aria-hidden="true">{category.icon}</span>
    {category.title}
  </button>
);

const cssPixels = (name: string) =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;

const Menu = () => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(menu[0]?.id ?? "");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const chipsBarRef = useRef<HTMLElement>(null);
  const chipsRowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const category = menu.find((cat) => cat.id === activeCategoryId);
  const photo = category ? menuPhotos[category.id] : undefined;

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
    <main className="min-h-screen bg-neutral-950 overflow-x-clip">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-32 pb-16 sm:pb-24 text-white">
        <div className="absolute inset-0">
          <ResponsiveImage
            priority
            photo={sitePhotos.menu}
            alt="Intérieur du restaurant"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/90" />
        </div>
        <div className="container-custom text-center relative z-10 px-4">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gold/20 text-gold tracking-[0.15em] uppercase text-xs font-semibold mb-3 sm:mb-4"
          >
            Gastronomie Italienne
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-serif text-4xl sm:text-5xl md:text-7xl font-bold mb-4 sm:mb-6"
          >
            Notre <span className="text-gold">Menu</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-white/90 max-w-2xl mx-auto text-base sm:text-lg mb-4 sm:mb-5"
          >
            Des ingrédients frais, des recettes authentiques et une passion pour
            l'excellence culinaire.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center"
          >
            <ItalianFlagBar />
          </motion.div>
        </div>
      </section>

      {/* Catégories : une rangée qui défile horizontalement sur mobile, collée sous la navbar.
          top suit la navbar, qui se masque quand on descend et revient quand on remonte. */}
      <nav
        ref={chipsBarRef}
        aria-label="Catégories du menu"
        className="sticky z-30 bg-neutral-950 border-b border-white/5 py-2 shadow-sm transition-[top] duration-300 ease-in-out"
        style={{ top: "var(--navbar-offset, 0px)" }}
      >
        <div className="container-custom px-4 sm:px-6 lg:px-8">
          <div
            ref={chipsRowRef}
            className="flex gap-2 overflow-x-auto scrollbar-hide snap-x scroll-px-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-5 lg:overflow-visible"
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
      <section className="section-padding">
        <div ref={listRef} className="container-custom px-4 sm:px-0">
          {category && (
            <motion.div
              key={category.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 sm:mb-8 flex flex-wrap items-center gap-3 sm:gap-x-4">
                <span className="text-3xl sm:text-4xl" aria-hidden="true">{category.icon}</span>
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white">
                    {category.title}
                  </h2>
                  <div className="w-12 sm:w-16 h-1 gold-gradient mt-1.5 sm:mt-2 rounded-full" />
                </div>
                {category.note && (
                  <p className="w-full lg:w-auto lg:ml-auto text-gray-400 text-sm italic lg:bg-white/5 lg:px-4 lg:py-2 lg:rounded-full">
                    {category.note}
                  </p>
                )}
              </div>

              {/* Image d'échantillon de la catégorie */}
              {photo && (
                <button
                  type="button"
                  aria-label={`Agrandir la photo : ${category.title}`}
                  className="block w-full mb-8 sm:mb-12 rounded-2xl overflow-hidden shadow-2xl cursor-pointer group"
                  onClick={() => setSelectedImage(photo.src)}
                >
                  <div className="relative w-full h-64 sm:h-80 md:h-96 overflow-hidden bg-neutral-900/50">
                    <ResponsiveImage
                      photo={photo}
                      sizes="(min-width: 1280px) 1216px, 100vw"
                      alt={category.title}
                      className={`w-full h-full transition-transform duration-700 group-hover:scale-105 ${category.imageFit === "contain" ? "object-contain" : "object-cover"}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                    {/* Overlay hint */}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <span className="text-white/80 text-sm font-medium px-4 py-2 rounded-full bg-black/60 border border-white/20">
                        Agrandir
                      </span>
                    </div>
                  </div>
                </button>
              )}

              <div className="space-y-8 sm:space-y-10">
                {category.items.length > 0 && <ItemList items={category.items} />}
                {category.subcategories?.map((sub) => (
                  <div key={sub.title}>
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white mb-4 flex items-center gap-3">
                      <span aria-hidden="true" className="w-2 h-2 rounded-full gold-gradient" />
                      {sub.title}
                    </h3>
                    <ItemList items={sub.items} />
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <Footer />

      {/* Lightbox for Menu Images */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-6 right-6 text-white hover:text-gold transition-colors p-2"
              aria-label="Fermer"
            >
              <X size={32} />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={selectedImage}
              alt="Plat agrandi"
              className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default Menu;
