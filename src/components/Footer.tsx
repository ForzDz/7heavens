import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Instagram, Facebook } from "lucide-react";
import ItalianFlagBar from "./ItalianFlagBar";
import TikTokIcon from "./icons/TikTokIcon";
import { site } from "@/config/site";

const Footer = () => {
  return (
    <footer className="bg-neutral-950 text-white">
      <div className="container-custom py-10">
        {/* Main Footer Content - Always Side by Side */}
        <div className="flex flex-row justify-center items-start gap-6 sm:gap-12 max-w-4xl mx-auto">
          {/* Contact Info - Left */}
          <div className="text-left flex-shrink-0">
            <h4 className="font-serif text-base sm:text-lg font-semibold mb-3 sm:mb-4 gold-text">
              Contact
            </h4>
            <ul className="space-y-2 sm:space-y-3">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="text-gold mt-0.5 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-gray-400">
                  {site.address.footerLabel}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-gold flex-shrink-0" />
                <span className="text-xs sm:text-sm text-gray-400">
                  {site.phone.display}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-gold flex-shrink-0" />
                <span className="text-xs sm:text-sm text-gray-400">
                  {site.email}
                </span>
              </li>
            </ul>

            {/* Social Icons */}
            <div className="flex gap-3 mt-4 sm:mt-6">
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-foreground transition-all"
                aria-label="Instagram"
              >
                <Instagram size={14} />
              </a>
              <a
                href={site.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-foreground transition-all"
                aria-label="Facebook"
              >
                <Facebook size={14} />
              </a>
              <a
                href={site.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-foreground transition-all"
                aria-label="TikTok"
              >
                <TikTokIcon size={14} />
              </a>
            </div>
          </div>

          {/* Vertical Separator Line - Always Visible */}
          <div className="w-px bg-white/10 self-stretch"></div>

          {/* Navigation - Right */}
          <div className="text-left flex-shrink-0">
            <h4 className="font-serif text-base sm:text-lg font-semibold mb-3 sm:mb-4 gold-text">
              Navigation
            </h4>
            <ul className="space-y-2 sm:space-y-3">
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
                    className="text-xs sm:text-sm text-gray-400 hover:text-gold transition-colors"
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
          <p className="text-xs sm:text-sm text-gray-500 mb-2">
            © {new Date().getFullYear()} 7Heavens Restaurant. Tous droits réservés.
          </p>
          <ItalianFlagBar className="justify-center" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
