import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Instagram, Facebook } from "lucide-react";
import logo from "@/assets/logo.webp";
import TikTokIcon from "./icons/TikTokIcon";
import { site } from "@/config/site";
import { useDialog } from "@/lib/useDialog";

const navLinks = [
  { name: "Accueil", path: "/" },
  { name: "Menu", path: "/menu" },
  { name: "Réservation", path: "/reservation" },
  { name: "Galerie", path: "/galerie" },
  { name: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const location = useLocation();

  // Un seul écouteur pour toute la vie du composant, passif, et au plus un calcul par image (rAF).
  // React ignore les setState qui ne changent rien : pas de re-rendu pendant le défilement.
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 50);
      // Masquée en descendant (au-delà de 100 px), visible en remontant ou en haut de page.
      setIsVisible(!(currentScrollY > lastScrollY && currentScrollY > 100));
      lastScrollY = currentScrollY;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Menu mobile ouvert : Échap ferme, Tab circule entre le bouton ✕ et les liens, la page ne défile plus.
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonsRef = useRef<HTMLDivElement>(null);
  useDialog(isMobileMenuOpen, () => setIsMobileMenuOpen(false), [mobileMenuRef, menuButtonsRef]);

  // Hauteur de la navbar publiée pour les éléments collants (barre des catégories du menu) :
  // --navbar-height = hauteur réelle, --navbar-offset = espace qu'elle occupe (0 quand elle est masquée).
  const navRef = useRef<HTMLElement>(null);
  const [navHeight, setNavHeight] = useState(0);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(() => setNavHeight(nav.offsetHeight));
    // border-box : la navbar change de hauteur par son padding (py-5 → py-3), invisible en content-box.
    observer.observe(nav, { box: "border-box" });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--navbar-height", `${navHeight}px`);
    root.setProperty("--navbar-offset", `${isVisible ? navHeight : 0}px`);
  }, [navHeight, isVisible]);

  return (
    <>
      <motion.nav
        ref={navRef}
        initial={{ y: -100 }}
        animate={{ y: isVisible ? 0 : -100 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "glass-navbar py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="container-custom flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img
              src={logo}
              alt="7 Heavens Logo"
              className="h-12 w-12 rounded-2xl object-cover shadow-md"
            />
            <span className={`font-serif text-xl font-semibold transition-colors duration-300 ${
              isScrolled ? "text-foreground" : "text-cream"
            }`}>
              7 Heavens
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`link-underline text-sm font-medium tracking-wide uppercase transition-colors duration-300 ${
                    location.pathname === link.path
                      ? "text-gold"
                      : isScrolled
                      ? "text-foreground hover:text-gold"
                      : "text-cream hover:text-gold-light"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          <div ref={menuButtonsRef} className="flex items-center gap-3 md:hidden">
            <a 
              href={`tel:${site.phone.tel}`}
              className={`p-2 transition-colors ${
                isScrolled ? "text-foreground" : "text-cream"
              }`}
              aria-label={`Appeler le restaurant au ${site.phone.display}`}
            >
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
            </a>
            
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`p-2 transition-colors ${
                isScrolled ? "text-foreground" : "text-cream"
              }`}
              aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            ref={mobileMenuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 bg-black/95 backdrop-blur-xl flex flex-col justify-center items-center"
          >
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold/5 blur-[100px] rounded-full pointer-events-none" />

            <ul className="flex flex-col items-center gap-8 relative z-10 w-full px-6" aria-label="Pages du site">
              {navLinks.map((link, index) => (
                <motion.li
                  key={link.path}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ delay: 0.1 + index * 0.1, duration: 0.5, ease: "easeOut" }}
                >
                  <Link
                    to={link.path}
                    aria-current={location.pathname === link.path ? "page" : undefined}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-3xl sm:text-4xl font-serif font-medium tracking-wide transition-all duration-300 ${
                      location.pathname === link.path
                        ? "gold-text scale-105"
                        : "text-white/80 hover:text-white hover:scale-105"
                    }`}
                  >
                    {link.name}
                  </Link>
                </motion.li>
              ))}
            </ul>

            {/* Mobile Menu Footer */}
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ delay: 0.6, duration: 0.8 }}
               className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-6"
            >
                <div aria-hidden="true" className="w-12 h-[1px] bg-white/10"></div>
                
                <div className="flex gap-2">
                  <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-12 w-12 items-center justify-center text-white/70 hover:text-gold transition-colors">
                    <Instagram size={24} aria-hidden="true" />
                  </a>
                  <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-12 w-12 items-center justify-center text-white/70 hover:text-gold transition-colors">
                    <Facebook size={24} aria-hidden="true" />
                  </a>
                  <a href={site.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex h-12 w-12 items-center justify-center text-white/70 hover:text-gold transition-colors">
                     <TikTokIcon size={24} />
                  </a>
                </div>
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
