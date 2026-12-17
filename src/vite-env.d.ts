/// <reference types="vite/client" />

/** Photos du dossier `photos/`, converties par plugins/photos.ts. */
declare module "virtual:photos" {
  export interface Photo {
    /** Nom du fichier d'origine, sans extension. */
    name: string;
    /** Dimensions de la plus grande version (1200 px maximum). */
    width: number;
    height: number;
    /** URL de la plus grande version. */
    src: string;
    srcSet: string;
  }

  /** photos/menu : clé = `id` de la catégorie dans src/data/menu.ts. */
  export const menuPhotos: Partial<Record<string, Photo>>;
  /** photos/site : photos fixes, toutes obligatoires (vérifié au build). */
  export const sitePhotos: Record<import("./config/photos").SitePhotoName, Photo>;
  /** photos/galerie, triées par nom de fichier. */
  export const galleryPhotos: { plats: Photo[]; ambiance: Photo[] };
}
