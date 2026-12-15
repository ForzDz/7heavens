import { Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Menu from "./pages/Menu";
import { lazyPage } from "./lib/lazyPage";

import FloatingWhatsApp from "./components/FloatingWhatsApp";

import ScrollToTop from "./components/ScrollToTop";
import PageMeta from "./components/PageMeta";

// /menu (QR code) est dans le JS principal. Les autres pages sont chargées à la demande ;
// celle qu'on ouvre directement est préchargée depuis index.html (plugins/preload.ts,
// liste dans src/config/routes.ts).
const Index = lazyPage(() => import("./pages/Index"));
const Reservation = lazyPage(() => import("./pages/Reservation"));
const Galerie = lazyPage(() => import("./pages/Galerie"));
const Contact = lazyPage(() => import("./pages/Contact"));
const NotFound = lazyPage(() => import("./pages/NotFound"));

const App = () => (
  // reducedMotion="user" : si le téléphone demande moins d'animations, plus de mouvements (fondus seulement).
  <MotionConfig reducedMotion="user">
    <Toaster />
    <BrowserRouter>
      <ScrollToTop />
      <PageMeta />
      {/* Pendant le chargement d'une page : rien (le fond du site est déjà sombre). */}
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Index />} />
          {/* /menu est encodée dans le QR code imprimé du restaurant : ne jamais la renommer. */}
          <Route path="/menu" element={<Menu />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/galerie" element={<Galerie />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <FloatingWhatsApp />
    </BrowserRouter>
  </MotionConfig>
);

export default App;
