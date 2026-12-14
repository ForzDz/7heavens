import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "framer-motion";
import { Fragment, useRef, useState, useMemo } from "react";
import { X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ItalianFlagBar from "@/components/ItalianFlagBar";
import { menu, formatPrice, type MenuCategory, type MenuItem } from "@/data/menu";

import { menuPhotos, sitePhotos } from "virtual:photos";
import ResponsiveImage from "@/components/ResponsiveImage";

// La carte (plats, prix) se modifie dans src/data/menu.ts, les photos dans photos/menu.

const MenuItemCard = ({ item }: { item: MenuItem }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.2 }}
      className="group relative bg-neutral-900/60 backdrop-blur-sm p-5 sm:p-6 rounded-xl border border-white/5 hover:border-gold/30 transition-all duration-300 hover:bg-neutral-900/80 hover:shadow-lg hover:shadow-gold/10"
    >
      {/* Header: Name and Price */}
      <div className="flex justify-between items-start gap-3 mb-3">
        <h3 className="font-serif text-lg sm:text-xl font-bold text-white group-hover:text-gold transition-colors duration-300 flex-1 min-w-0">
          {item.name}
        </h3>
        <span className="shrink-0 text-lg sm:text-xl font-serif font-bold text-gold whitespace-nowrap ml-2">
          {formatPrice(item.price)}
        </span>
      </div>

      {/* Elegant gold separator line */}
      <div className="h-px bg-gradient-to-r from-gold/60 via-gold/40 to-transparent mb-4" />

      {/* Description */}
      {item.description && (
        <p className="text-gray-400 text-sm sm:text-base leading-relaxed font-light">
          {item.description}
        </p>
      )}
    </motion.div>
  );
};

const CategoryButton = ({
  category,
  isActive,
  onClick
}: {
  category: MenuCategory;
  isActive: boolean;
  onClick: () => void;
}) => {
  // Libellé sur deux lignes sur mobile : "Boissons" / "Chaudes"
  const spaceIndex = category.title.indexOf(" ");
  const labelParts =
    category.splitLabel && spaceIndex > 0
      ? [category.title.slice(0, spaceIndex), category.title.slice(spaceIndex + 1)]
      : null;

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        flex items-center justify-center gap-2 px-3 sm:px-4 lg:px-5 py-2.5 rounded-full font-medium text-xs sm:text-sm lg:text-sm transition-all duration-300 w-full h-full min-h-[44px] sm:min-h-[48px]
        ${isActive
          ? "bg-gold text-black shadow-lg shadow-gold/40 border-2 border-gold"
          : "bg-neutral-900/80 backdrop-blur-sm border-2 border-white/10 text-white hover:border-gold/50 hover:bg-gold/10 hover:shadow-md"}
      `}
    >
      {/* Icône toujours à gauche du texte */}
      <span className="text-sm sm:text-base lg:text-lg flex-shrink-0">
        {category.icon}
      </span>

      {/* Texte : sur une ou deux lignes selon la catégorie */}
      {labelParts ? (
        <span className="font-semibold leading-tight text-center">
          {labelParts[0]}{" "}
          <span className="block sm:inline">{labelParts[1]}</span>
        </span>
      ) : (
        <span className="font-semibold leading-tight text-center">
          {category.title}
        </span>
      )}
    </motion.button>
  );
};

const Menu = () => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(menu[0]?.id ?? "");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const filteredMenu = useMemo(() => {
    return menu.filter(cat => cat.id === activeCategoryId);
  }, [activeCategoryId]);

  return (
    <main className="min-h-screen bg-neutral-950 overflow-x-hidden">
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

      {/* Category Filter Buttons */}
      <section className="sticky top-16 z-30 bg-neutral-950/95 backdrop-blur-xl border-b border-white/5 py-3 sm:py-3 shadow-sm">
        <div className="container-custom px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-3 sm:grid-cols-4 lg:flex lg:flex-wrap gap-2.5 sm:gap-3 lg:gap-3 items-stretch"
          >
            {menu.map((cat) => (
              <Fragment key={cat.id}>
                {cat.gridGapBefore && (
                  <div className="min-h-[44px] sm:min-h-[48px]" />
                )}
                <CategoryButton
                  category={cat}
                  isActive={activeCategoryId === cat.id}
                  onClick={() => setActiveCategoryId(cat.id)}
                />
              </Fragment>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Menu Categories */}
      <section className="section-padding">
        <div className="container-custom px-4 sm:px-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategoryId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {filteredMenu.map((category) => {
                const photo = menuPhotos[category.id];
                return (
                <div key={category.id} className="mb-12 sm:mb-16 last:mb-0">
                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-6 sm:mb-8 flex items-center gap-3 sm:gap-4"
                  >
                    <span className="text-3xl sm:text-4xl">{category.icon}</span>
                    <div>
                      <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white">
                        {category.title}
                      </h2>
                      <div className="w-12 sm:w-16 h-1 gold-gradient mt-1.5 sm:mt-2 rounded-full" />
                    </div>
                    {category.note && (
                      <span className="hidden lg:inline-block ml-auto text-gray-400 text-sm italic bg-white/5 px-4 py-2 rounded-full">
                        {category.note}
                      </span>
                    )}
                  </motion.div>

                    {/* Image d'échantillon de la catégorie */}
                  {photo && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="mb-8 sm:mb-12 rounded-2xl overflow-hidden shadow-2xl cursor-pointer group"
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
                           <span className="text-white/80 text-sm font-medium px-4 py-2 rounded-full bg-black/50 backdrop-blur-sm border border-white/20">
                             Agrandir
                           </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div className="space-y-4 sm:space-y-6">
                    {category.items.length > 0 && (
                      <div className="flex flex-col gap-3 sm:gap-4">
                        {category.items.map((item) => (
                          <MenuItemCard key={item.name} item={item} />
                        ))}
                      </div>
                    )}
                    {category.subcategories?.map((sub) => (
                      <div key={sub.title} className="space-y-4 sm:space-y-6">
                        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white mb-4 sm:mb-6 flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full gold-gradient" />
                          {sub.title}
                        </h3>
                        <div className="flex flex-col gap-3 sm:gap-4">
                          {sub.items.map((item) => (
                            <MenuItemCard key={item.name} item={item} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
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
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm"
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
