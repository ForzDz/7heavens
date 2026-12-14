import type { Photo } from "virtual:photos";

interface ResponsiveImageProps {
  photo: Photo;
  alt: string;
  className?: string;
  /** Largeur affichée, pour que le navigateur choisisse entre 800 et 1200 px. */
  sizes?: string;
  /** Photo visible dès l'ouverture de la page : chargée en priorité. Les autres attendent d'approcher de l'écran. */
  priority?: boolean;
}

// React 18 ne connaît pas encore la prop fetchPriority : on passe l'attribut HTML en minuscules.
const highPriority = { fetchpriority: "high" } as Record<string, string>;

const ResponsiveImage = ({ photo, alt, className, sizes = "100vw", priority = false }: ResponsiveImageProps) => (
  <img
    {...(priority ? highPriority : { loading: "lazy", decoding: "async" })}
    sizes={sizes}
    srcSet={photo.srcSet}
    src={photo.src}
    width={photo.width}
    height={photo.height}
    alt={alt}
    className={className}
  />
);

export default ResponsiveImage;
