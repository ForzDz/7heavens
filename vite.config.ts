import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import photos from "./plugins/photos";
import preload from "./plugins/preload";
import seo from "./plugins/seo";
import { lazyRoutes } from "./src/config/routes";
import { heroByRoute, sitePhotoNames } from "./src/config/photos";
import { site } from "./src/config/site";
import { pages } from "./src/config/seo";
import { menu } from "./src/data/menu";

/** Remplace les %SITE_…% de index.html par les valeurs de src/config/site.ts. */
const siteHtmlPlaceholders = (): Plugin => {
  const values: Record<string, string> = {
    "%SITE_URL%": site.url,
    "%SITE_PHONE%": site.phone.display,
    "%SITE_STREET%": site.address.street,
    "%SITE_CITY%": site.address.city,
    "%SITE_COUNTRY%": site.address.country,
  };
  return {
    name: "site-html-placeholders",
    transformIndexHtml: (html) =>
      Object.entries(values).reduce((out, [key, value]) => out.split(key).join(value), html),
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    siteHtmlPlaceholders(),
    seo({ site, pages, menu }),
    photos({ menuIds: menu.map(({ id }) => id), siteNames: [...sitePhotoNames], heroByRoute }),
    preload({ lazyRoutes, fonts: ["inter-latin-wght-normal", "playfair-display-latin-wght-normal", "playfair-display-latin-wght-italic"] }),
  ],
  build: {
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui': ['framer-motion', 'lucide-react', '@radix-ui/react-toast'],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
