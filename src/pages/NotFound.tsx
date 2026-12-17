import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Adresse inconnue. Titre et « noindex » : src/components/PageMeta.tsx.
const NotFound = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="flex min-h-[80vh] items-center justify-center px-4 pt-24 pb-16">
      <div className="max-w-xl text-center">
        <p className="gold-text font-serif text-7xl font-bold sm:text-8xl">404</p>
        <h1 className="mt-4 font-serif text-3xl font-bold text-cream sm:text-4xl">Page introuvable</h1>
        <p className="mt-4 text-base text-cream/80 sm:text-lg">
          Cette page n'existe pas ou a été déplacée. Le menu, les réservations et nos coordonnées sont toujours là.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
          <Link to="/menu" className="btn-gold text-sm sm:text-base">
            Voir le menu
          </Link>
          <Link to="/" className="btn-outline-gold text-sm sm:text-base">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;
