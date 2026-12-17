import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { whatsappSendUrl } from "@/lib/whatsapp";

/** Message déjà tapé à l'ouverture de WhatsApp : le restaurant sait d'où vient le contact. */
const GREETING = "Bonjour 7 Heavens, ";

/**
 * Bouton WhatsApp en bas à droite de toutes les pages.
 * Même lien que les formulaires, ouvert dans le même onglet : fiable dans les navigateurs
 * intégrés d'Instagram et TikTok. Le footer a une marge en bas pour ne pas être caché.
 */
const FloatingWhatsApp = () => {
  return (
    <motion.a
      href={whatsappSendUrl(GREETING)}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-[calc(1.5rem+env(safe-area-inset-right))] z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl hover:bg-[#20bd5a] transition-colors"
      aria-label="Écrire au restaurant sur WhatsApp"
    >
      <MessageCircle size={28} fill="currentColor" className="text-white" aria-hidden="true" />
    </motion.a>
  );
};

export default FloatingWhatsApp;
