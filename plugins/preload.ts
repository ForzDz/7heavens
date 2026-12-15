import type { Plugin } from "vite";
import type { OutputBundle, OutputChunk } from "rollup";

interface Options {
  /** Route → fichier de la page chargée en différé (React.lazy), ex. { "/": "src/pages/Index.tsx" }. */
  lazyRoutes: Record<string, string>;
  /** Polices à précharger : début du nom de fichier généré, ex. "inter-latin-wght-normal". */
  fonts: string[];
}

/**
 * Précharge depuis index.html ce qui serait sinon découvert tard :
 * - les deux polices du premier affichage (sinon trouvées seulement après le CSS) ;
 * - le JS de la page ouverte quand elle est chargée en différé (sinon demandé après le JS principal).
 * Inséré à la place de <!-- preload:critical --> (index.html, avant la feuille de style : un script
 * placé après attendrait son chargement pour s'exécuter). Au build seulement.
 */
const MARKER = "<!-- preload:critical -->";

export default function preload({ lazyRoutes, fonts }: Options): Plugin {
  return {
    name: "critical-preload",
    apply: "build",
    transformIndexHtml(html, ctx) {
      const bundle = ctx.bundle as OutputBundle | undefined;
      if (!bundle) return;
      if (!html.includes(MARKER)) throw new Error(`[preload] Repère ${MARKER} absent de index.html`);
      const files = Object.values(bundle);
      const chunks = files.filter((file): file is OutputChunk => file.type === "chunk");

      const fontTags = fonts.map((prefix) => {
        const asset = files.find((file) => file.type === "asset" && file.fileName.startsWith(`assets/${prefix}-`));
        if (!asset) throw new Error(`[preload] Police introuvable dans le build : ${prefix}`);
        return `<link rel="preload" as="font" type="font/woff2" href="/${asset.fileName}" crossorigin>`;
      });

      // Fichiers déjà chargés au démarrage (point d'entrée et ses imports statiques).
      const initial = new Set<string>();
      const addStatic = (fileName: string) => {
        if (initial.has(fileName)) return;
        initial.add(fileName);
        chunks.find((chunk) => chunk.fileName === fileName)?.imports.forEach(addStatic);
      };
      chunks.filter((chunk) => chunk.isEntry).forEach((chunk) => addStatic(chunk.fileName));

      const byRoute: Record<string, string[]> = {};
      for (const [route, page] of Object.entries(lazyRoutes)) {
        const chunk = chunks.find((c) => c.isDynamicEntry && c.facadeModuleId?.replace(/\\/g, "/").endsWith(page));
        if (!chunk) throw new Error(`[preload] Page chargée en différé introuvable dans le build : ${page}`);
        const needed = new Set<string>();
        const add = (fileName: string) => {
          if (initial.has(fileName) || needed.has(fileName)) return;
          needed.add(fileName);
          chunks.find((c) => c.fileName === fileName)?.imports.forEach(add);
        };
        add(chunk.fileName);
        byRoute[route] = [...needed].map((fileName) => `/${fileName}`);
      }

      const script =
        `(function(){var f=${JSON.stringify(byRoute)}[location.pathname.replace(/\\/+$/,"")||"/"];` +
        `if(!f)return;f.forEach(function(h){var l=document.createElement("link");l.rel="modulepreload";` +
        `l.crossOrigin="";l.href=h;document.head.appendChild(l)})})()`;

      return html.replace(MARKER, () => [...fontTags, `<script>${script}</script>`].join("\n    "));
    },
  };
}
