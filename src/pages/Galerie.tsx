import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { galleryPhotos, sitePhotos, type Photo } from "virtual:photos";
import ResponsiveImage from "@/components/ResponsiveImage";

type GalleryFilter = 'all' | 'interior' | 'dishes';

// Noms donnés par les téléphones et les messageries (IMG_1234, WhatsApp Image…) : à ne pas afficher.
const TECHNICAL_WORDS = /\b(img|image|photo|dsc[fn]?|pxl|whatsapp|wa\d*|screenshot|capture|at|am|pm|food)\b/gi;

/** Légende tirée du nom de fichier : "03-pasta-puttanesca" -> "pasta puttanesca", "IMG_1234" -> "". */
const captionOf = (name: string) => {
  const words = name.replace(/^\d{1,2}-/, "").replace(/[-_]+/g, " ").trim();
  return /\p{L}/u.test(words.replace(TECHNICAL_WORDS, "")) ? words : "";
};

const toImage = (photo: Photo, isInterior: boolean) => {
  const caption = captionOf(photo.name);
  return {
    photo,
    caption,
    alt: caption || (isInterior ? "Ambiance du restaurant 7 Heavens" : "Plat du restaurant 7 Heavens"),
    /** "01-…" : photo placée en premier, dans l'ordre des numéros. */
    isPinned: /^\d{1,2}-/.test(photo.name),
  };
};

// Les photos viennent de photos/galerie (voir README).
const dishesImages = galleryPhotos.plats.map((photo) => toImage(photo, false));
const interiorImages = galleryPhotos.ambiance.map((photo) => toImage(photo, true));
const allImages = [...dishesImages, ...interiorImages];

const Galerie = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [visibleCount, setVisibleCount] = useState(12);

  const displayedImages = useMemo(() => {
    switch(activeFilter) {
      case 'interior': return interiorImages;
      case 'dishes': return dishesImages;
      default: {
        // Photos numérotées d'abord, dans l'ordre ; les autres sont mélangées pour la variété.
        const pinned = allImages.filter(img => img.isPinned);
        const others = allImages.filter(img => !img.isPinned).sort(() => Math.random() - 0.5);
        return [...pinned, ...others];
      }
    }
  }, [activeFilter]);

  const handleFilterChange = (filter: GalleryFilter) => {
    setActiveFilter(filter);
    setVisibleCount(12); // Reset visible count on filter change
  };

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 text-primary-foreground">
        <div className="absolute inset-0">
          <ResponsiveImage
            priority
            photo={sitePhotos.galerie}
            alt="Intérieur du restaurant"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>
        <div className="container-custom text-center relative z-10">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gold tracking-[0.2em] uppercase text-sm font-medium"
          >
            Notre Univers
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-serif text-5xl md:text-6xl font-bold mt-4 mb-6"
          >
            <span className="text-white">Galerie</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-white/90 max-w-2xl mx-auto"
          >
            Découvrez l'atmosphère unique de 7 Heavens à travers nos photos. 
            Une invitation visuelle à notre table.
          </motion.p>
        </div>
      </section>

      {/* Main Gallery Section */}
      <section className="section-padding">
        <div className="container-custom max-w-6xl">
          
          {/* Filter Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap justify-center gap-4 mb-12"
          >
            {([
              { id: 'all', label: 'Tout Voir' },
              { id: 'interior', label: 'Ambiance' },
              { id: 'dishes', label: 'Plats' }
            ] satisfies { id: GalleryFilter; label: string }[]).map((filter) => (
              <button
                key={filter.id}
                onClick={() => handleFilterChange(filter.id)}
                className={`px-6 py-2 rounded-full border transition-all duration-300 font-medium ${
                  activeFilter === filter.id 
                    ? "bg-gold border-gold text-black" 
                    : "bg-transparent border-white/20 text-white hover:border-gold/50 hover:text-gold"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </motion.div>

          {/* Image Grid */}
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            <AnimatePresence mode="popLayout">
              {displayedImages.slice(0, visibleCount).map((image) => (
                <motion.div
                  key={image.photo.src}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="relative overflow-hidden rounded-2xl cursor-pointer group shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 aspect-[4/3]"
                  onClick={() => setSelectedImage(image.photo.src)}
                >
                  <ResponsiveImage
                    photo={image.photo}
                    alt={image.alt}
                    sizes="(min-width: 1152px) 340px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                    <p className="text-white font-serif text-lg capitalize">
                      {image.caption}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Load More Button */}
          {visibleCount < displayedImages.length && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center mt-12"
            >
              <button 
                onClick={() => setVisibleCount(prev => prev + 12)}
                className="btn-gold px-8 py-3 text-lg"
              >
                Charger plus
              </button>
            </motion.div>
          )}

        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-6 right-6 text-cream hover:text-gold transition-colors"
              aria-label="Fermer"
            >
              <X size={32} />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={selectedImage}
              alt="Image agrandie"
              className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  );
};

export default Galerie;
