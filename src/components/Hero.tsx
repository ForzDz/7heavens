import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { sitePhotos } from "virtual:photos";
import ResponsiveImage from "./ResponsiveImage";

const ease = [0.22, 1, 0.36, 1] as const;

const Hero = () => {
  return (
    <section className="relative flex h-[100svh] min-h-[600px] items-end overflow-hidden">
      {/* Photo plein cadre et un seul voile, du fond vers le haut, pour la lisibilité du texte. */}
      <div className="absolute inset-0">
        <ResponsiveImage
          priority
          photo={sitePhotos.accueil}
          alt="Salle du restaurant 7 Heavens"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--background))_0%,hsl(var(--background)/0.85)_40%,hsl(var(--background)/0.45)_70%,hsl(var(--background)/0.6)_100%)]" />
      </div>

      <div className="container-custom relative z-10 w-full px-5 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        {/* Le titre est l'élément LCP de l'accueil : il glisse sans fondu et reste visible dès le premier rendu.
            Pas d'opacité 0 sur ce conteneur ni sur le titre (un fondu retarde le LCP mesuré). */}
        <motion.div
          initial={{ y: 24 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="max-w-3xl"
        >
          <p className="eyebrow mb-5">Restaurant italien · Oran</p>

          <h1 className="font-serif text-[2.75rem] font-semibold leading-[1.05] text-cream sm:text-6xl md:text-7xl lg:text-8xl">
            Cuisine italienne{" "}
            <br />
            <em className="font-normal italic text-gold">d'exception</em>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease }}
          >
            <p className="mt-6 max-w-md text-base leading-relaxed text-cream/75 sm:text-lg">
              Pâtes, risotto, viandes et poissons, servis dans un cadre chaleureux au cœur d'Oran.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/menu" className="btn-primary">
                Voir le menu
              </Link>
              <Link to="/reservation" className="btn-secondary">
                Réserver une table
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
