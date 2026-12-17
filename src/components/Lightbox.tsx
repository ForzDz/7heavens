import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useDialog } from "@/lib/useDialog";

export interface LightboxImage {
  src: string;
  alt: string;
}

interface LightboxProps {
  image: LightboxImage | null;
  onClose: () => void;
}

/**
 * Photo en grand (menu, galerie). Fermeture : bouton, Échap, ou toucher le fond.
 * Le focus reste dans la fenêtre et revient sur la photo d'origine à la fermeture.
 */
const Lightbox = ({ image, onClose }: LightboxProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialog(image !== null, onClose, [dialogRef]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo agrandie : ${image.alt}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 flex h-12 w-12 items-center justify-center rounded-full text-white hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold transition-colors"
            aria-label="Fermer la photo"
          >
            <X size={32} aria-hidden="true" />
          </button>
          <motion.img
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            src={image.src}
            alt={image.alt}
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Lightbox;
