import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { whatsappChatUrl } from "@/lib/whatsapp";

const FloatingWhatsApp = () => {
  return (
    <motion.a
      href={whatsappChatUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl hover:bg-[#20bd5a] transition-colors"
      aria-label="Contacter sur WhatsApp"
    >
      <MessageCircle size={28} fill="currentColor" className="text-white" />
    </motion.a>
  );
};

export default FloatingWhatsApp;
