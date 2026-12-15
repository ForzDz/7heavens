import { Toaster } from "@/components/ui/toaster";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Index from "./pages/Index";
import Menu from "./pages/Menu";
import Reservation from "./pages/Reservation";
import Galerie from "./pages/Galerie";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import FloatingWhatsApp from "./components/FloatingWhatsApp";

import ScrollToTop from "./components/ScrollToTop";

const App = () => (
  // reducedMotion="user" : si le téléphone demande moins d'animations, plus de mouvements (fondus seulement).
  <MotionConfig reducedMotion="user">
    <Toaster />
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Index />} />
        {/* /menu est encodée dans le QR code imprimé du restaurant : ne jamais la renommer. */}
        <Route path="/menu" element={<Menu />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path="/galerie" element={<Galerie />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <FloatingWhatsApp />
    </BrowserRouter>
  </MotionConfig>
);

export default App;
