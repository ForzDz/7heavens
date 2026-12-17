import { useRef } from "react";
import { useInView } from "framer-motion";
import { site } from "@/config/site";

/**
 * Carte Google Maps chargée seulement quand elle approche de l'écran.
 * `loading="lazy"` ne suffit pas : Chrome charge les iframes plusieurs milliers de pixels à l'avance,
 * soit ~500 Ko de JS Google Maps au démarrage de l'accueil sur mobile, en concurrence avec le hero.
 */
const MapEmbed = () => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "300px 0px" });

  return (
    <div ref={ref} className="w-full h-full">
      {near && (
        <iframe
          src={site.maps.embedUrl}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Localisation 7 Heavens Oran"
        />
      )}
    </div>
  );
};

export default MapEmbed;
