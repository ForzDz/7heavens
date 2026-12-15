import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Instagram, Facebook } from "lucide-react";
import ItalianFlagBar from "./ItalianFlagBar";
import TikTokIcon from "./icons/TikTokIcon";
import { site } from "@/config/site";

const Footer = () => {
  return (
    <footer className="bg-neutral-950 text-white">
      {/* pb-24 sur mobile : le bouton WhatsApp flottant ne cache pas le bas du footer. */}
      <div className="container-custom pt-10 pb-24 md:pb-10">
        {/* Main Footer Content - Always Side by Side */}
        <div className="flex flex-row justify-center items-start gap-6 sm:gap-12 max-w-4xl mx-auto">
          {/* Contact Info - Left */}
          <div className="text-left flex-shrink-0">
            <h2 className="font-serif text-base sm:text-lg font-semibold mb-3 sm:mb-4 gold-text">
              Contact
            </h2>
            <ul className="space-y-1 sm:space-y-2">
              <li className="flex items-start gap-2 py-1.5">
                <MapPin size={14} className="text-gold mt-0.5 flex-shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm text-gray-400">
                  {site.address.footerLabel}
                </span>
              </li>
              <li>
                <a href={`tel:${site.phone.tel}`} className="flex items-center gap-2 py-1.5 text-xs sm:text-sm text-gray-400 hover:text-gold transition-colors">
                  <Phone size={14} className="text-gold flex-shrink-0" aria-hidden="true" />
                  {site.phone.display}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="flex items-center gap-2 py-1.5 text-xs sm:text-sm text-gray-400 hover:text-gold transition-colors break-all">
                  <Mail size={14} className="text-gold flex-shrink-0" aria-hidden="true" />
                  {site.email}
                </a>
              </li>
            </ul>

            {/* Social Icons */}
            <div className="flex gap-2 mt-4 sm:mt-6">
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-foreground transition-all"
                aria-label="Instagram"
              >
                <Instagram size={18} aria-hidden="true" />
              </a>
              <a
                href={site.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-foreground transition-all"
                aria-label="Facebook"
              >
                <Facebook size={18} aria-hidden="true" />
              </a>
              <a
                href={site.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-foreground transition-all"
                aria-label="TikTok"
              >
                <TikTokIcon size={18} />
              </a>
            </div>
          </div>

          {/* Vertical Separator Line - Always Visible */}
          <div aria-hidden="true" className="w-px bg-white/10 self-stretch"></div>

          {/* Navigation - Right */}
          <div className="text-left flex-shrink-0">
            <h2 className="font-serif text-base sm:text-lg font-semibold mb-3 sm:mb-4 gold-text">
              Navigation
            </h2>
            <ul className="space-y-1 sm:space-y-2">
              {[
                { name: "Accueil", path: "/" },
                { name: "Notre Menu", path: "/menu" },
                { name: "Réservation", path: "/reservation" },
                { name: "Galerie", path: "/galerie" },
                { name: "Contact", path: "/contact" },
              ].map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="inline-block py-1.5 text-xs sm:text-sm text-gray-400 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar - Centered */}
        <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-white/10 text-center">
          <p className="text-xs sm:text-sm text-gray-400 mb-2">
            © {new Date().getFullYear()} 7Heavens Restaurant. Tous droits réservés.
          </p>
          <ItalianFlagBar className="justify-center" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
