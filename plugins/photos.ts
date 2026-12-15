/**
 * Pipeline photos : tout ce qui est déposé dans `photos/` est converti automatiquement
 * en WebP 800 et 1200 px au lancement de `npm run dev` et de `npm run build`.
 * Aucune commande à lancer. Mode d'emploi : README, section « Ajouter ou remplacer une photo ».
 *
 * Les originaux ne sont jamais modifiés. Les versions générées vont dans node_modules/.cache
 * (jamais commitées) et sont exposées au site par le module `virtual:photos`.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { Plugin } from "vite";

const WIDTHS = [800, 1200];
const QUALITY = 75;
const ACCEPTED = /\.(jpe?g|png|webp)$/i;
const IGNORED = /^(\.|thumbs\.db$|desktop\.ini$)/i;
const FOLDERS = ["menu", "site", "galerie/plats", "galerie/ambiance"] as const;

type Folder = (typeof FOLDERS)[number];

interface Options {
  /** `id` des catégories de src/data/menu.ts : seuls noms acceptés dans photos/menu. */
  menuIds: string[];
  /** Noms attendus dans photos/site (tous obligatoires). */
  siteNames: string[];
  /** Route -> photo de photos/site affichée en haut de la page, à précharger (LCP). */
  heroByRoute: Record<string, string>;
}

interface Variant {
  file: string;
  width: number;
}

interface Photo {
  /** Nom du fichier d'origine, sans extension. */
  name: string;
  /** Empreinte du fichier d'origine : repère les doublons exacts. */
  hash: string;
  width: number;
  height: number;
  variants: Variant[];
}

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const fail = (message: string): never => {
  throw new Error(`[photos] ${message}`);
};

type Converted = Pick<Photo, "width" | "height" | "variants">;

/** Conversions d'un même lancement, par contenu : deux photos identiques ne sont converties qu'une fois. */
type Conversions = Map<string, Promise<Converted>>;

/** Résultat d'un lancement précédent (même contenu, mêmes réglages), s'il est complet et lisible. */
async function readCache(outDir: string): Promise<Converted | null> {
  try {
    const info = JSON.parse(await readFile(path.join(outDir, "info.json"), "utf8")) as Converted;
    // Le cache ne garde que les noms de fichiers : il reste valable si le projet change de dossier.
    const variants = info.variants.map(({ file, width }) => ({ file: path.join(outDir, file), width }));
    return variants.every(({ file }) => existsSync(file)) ? { ...info, variants } : null;
  } catch {
    return null; // Absent ou abîmé (build interrompu) : on reconvertit.
  }
}

async function generate(input: Buffer, name: string, outDir: string): Promise<Converted> {
  await mkdir(outDir, { recursive: true });
  // autoOrient() : les photos de téléphone sont redressées d'après leur orientation EXIF.
  const { width: sourceWidth } = (await sharp(input).metadata()).autoOrient;
  // Jamais d'agrandissement : une photo de 900 px donne 800 et 900 px.
  const widths = [...new Set(WIDTHS.map((width) => Math.min(width, sourceWidth)))];
  const variants: Variant[] = [];
  let size = { width: 0, height: 0 };

  for (const width of widths) {
    const { data, info } = await sharp(input)
      .autoOrient()
      .resize({ width })
      .webp({ quality: QUALITY, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    const file = path.join(outDir, `${slug(name) || "photo"}-${width}.webp`);
    await writeFile(file, data);
    variants.push({ file, width: info.width });
    size = { width: info.width, height: info.height };
  }

  // Écrit puis renommé : un info.json n'est jamais lu à moitié écrit.
  const infoFile = path.join(outDir, "info.json");
  const cached = { ...size, variants: variants.map(({ file, width }) => ({ file: path.basename(file), width })) };
  await writeFile(`${infoFile}.tmp`, JSON.stringify(cached));
  await rename(`${infoFile}.tmp`, infoFile);
  return { ...size, variants };
}

async function convert(source: string, cacheDir: string, conversions: Conversions): Promise<Photo> {
  const name = path.parse(source).name;
  const input = await readFile(source);
  const hash = createHash("sha256").update(input).digest("hex").slice(0, 16);
  const outDir = path.join(cacheDir, `${hash}-q${QUALITY}-${WIDTHS.join("-")}`);

  let job = conversions.get(outDir);
  if (!job) {
    job = readCache(outDir).then((cached) => cached ?? generate(input, name, outDir));
    conversions.set(outDir, job);
  }

  try {
    return { name, hash, ...(await job) };
  } catch (error) {
    return fail(`Impossible de lire ${source}. Le fichier est peut-être abîmé. (${(error as Error).message})`);
  }
}

export default function photos({ menuIds, siteNames, heroByRoute }: Options): Plugin {
  const MODULE_ID = "virtual:photos";
  const RESOLVED_ID = `\0${MODULE_ID}`;
  let root = "";
  let photosDir = "";
  let cacheDir = "";
  let library: Record<Folder, Photo[]>;

  const listFolder = async (folder: Folder): Promise<string[]> => {
    const dir = path.join(photosDir, folder);
    if (!existsSync(dir)) return [];
    const entries = (await readdir(dir)).filter((file) => !IGNORED.test(file));
    const refused = entries.find((file) => !ACCEPTED.test(file));
    if (refused) {
      const hint = /\.hei[cf]$/i.test(refused)
        ? "Le format HEIC (iPhone) n'est pas lisible : exporte la photo en JPG."
        : "Formats acceptés : JPG, PNG, WebP.";
      fail(`photos/${folder}/${refused} n'est pas utilisable. ${hint}`);
    }
    return entries.sort((a, b) => a.localeCompare(b, "fr", { numeric: true })).map((file) => path.join(dir, file));
  };

  /** Une photo rangée au mauvais endroit serait ignorée sans bruit : on préfère le signaler. */
  const checkStrayEntries = async () => {
    for (const [dir, known] of [["", ["menu", "site", "galerie"]], ["galerie", ["plats", "ambiance"]]] as const) {
      const full = path.join(photosDir, dir);
      if (!existsSync(full)) continue;
      const stray = (await readdir(full)).find((entry) => !IGNORED.test(entry) && !(known as readonly string[]).includes(entry));
      if (stray) {
        fail(`${path.posix.join("photos", dir, stray)} est mal rangé. Dossiers possibles : ${FOLDERS.map((f) => `photos/${f}`).join(", ")}.`);
      }
    }
  };

  /** Dossiers où le nom du fichier désigne l'emplacement : un nom connu, une seule photo par nom. */
  const checkNames = (folder: Folder, files: string[], allowed: string[]) => {
    const seen = new Map<string, string>();
    for (const file of files) {
      const base = path.basename(file);
      const key = slug(path.parse(file).name);
      if (!allowed.includes(key)) {
        fail(`photos/${folder}/${base} ne correspond à aucun emplacement. Noms possibles : ${allowed.join(", ")}.`);
      }
      const other = seen.get(key);
      if (other) fail(`Deux photos pour « ${key} » dans photos/${folder} : ${other} et ${base}. Supprime l'ancienne.`);
      seen.set(key, base);
    }
  };

  const loadLibrary = async () => {
    await checkStrayEntries();
    const files = {} as Record<Folder, string[]>;
    for (const folder of FOLDERS) files[folder] = await listFolder(folder);

    checkNames("menu", files.menu, menuIds);
    checkNames("site", files.site, siteNames);
    const present = files.site.map((file) => slug(path.parse(file).name));
    const missing = siteNames.filter((name) => !present.includes(name));
    if (missing.length) fail(`Photo manquante dans photos/site : ${missing.join(", ")}.`);

    const next = {} as Record<Folder, Photo[]>;
    const conversions: Conversions = new Map();
    for (const folder of FOLDERS) {
      next[folder] = [];
      // Par petits lots : des photos de 10 Mo ne doivent pas saturer la mémoire.
      for (let i = 0; i < files[folder].length; i += 6) {
        next[folder].push(...(await Promise.all(files[folder].slice(i, i + 6).map((file) => convert(file, cacheDir, conversions)))));
      }
    }

    // Galerie : une photo identique à une autre n'est affichée qu'une fois.
    const shown = new Map<string, string>();
    for (const folder of ["galerie/plats", "galerie/ambiance"] as const) {
      next[folder] = next[folder].filter((photo) => {
        const twin = shown.get(photo.hash);
        if (twin) console.warn(`[photos] Doublon ignoré dans la galerie : ${photo.name} est identique à ${twin}.`);
        else shown.set(photo.hash, photo.name);
        return !twin;
      });
    }
    library = next;
  };

  return {
    name: "photos",

    configResolved(config) {
      root = config.root;
      photosDir = path.join(root, "photos");
      cacheDir = path.join(root, "node_modules", ".cache", "photos");
    },

    async buildStart() {
      await loadLibrary();
    },

    // En développement : une photo déposée, remplacée ou supprimée recharge la page toute seule.
    configureServer(server) {
      server.watcher.add(photosDir);
      let timer: NodeJS.Timeout | undefined;
      server.watcher.on("all", (event, file) => {
        if (!file.startsWith(photosDir + path.sep) || event.endsWith("Dir")) return;
        clearTimeout(timer);
        timer = setTimeout(async () => {
          try {
            await loadLibrary();
            const module = server.moduleGraph.getModuleById(RESOLVED_ID);
            if (module) server.moduleGraph.invalidateModule(module);
            server.ws.send({ type: "full-reload" });
          } catch (error) {
            server.config.logger.error((error as Error).message);
          }
        }, 300);
      });
    },

    resolveId: (id) => (id === MODULE_ID ? RESOLVED_ID : undefined),

    load(id) {
      if (id !== RESOLVED_ID) return;
      const imports: string[] = [];
      const toCode = (photo: Photo) => {
        const sources = photo.variants.map(({ file, width }) => {
          const variable = `p${imports.length}`;
          imports.push(`import ${variable} from ${JSON.stringify(file.split(path.sep).join("/"))};`);
          return `[${variable},${width}]`;
        });
        return `photo(${JSON.stringify(photo.name)},${photo.width},${photo.height},[${sources.join(",")}])`;
      };
      const byName = (folder: Folder) =>
        `{${library[folder].map((photo) => `${JSON.stringify(slug(photo.name))}:${toCode(photo)}`).join(",")}}`;
      const list = (folder: Folder) => `[${library[folder].map(toCode).join(",")}]`;

      const body = [
        "const photo = (name, width, height, sources) => ({ name, width, height, src: sources[sources.length - 1][0], srcSet: sources.map(([url, w]) => `${url} ${w}w`).join(', ') });",
        `export const menuPhotos = ${byName("menu")};`,
        `export const sitePhotos = ${byName("site")};`,
        `export const galleryPhotos = { plats: ${list("galerie/plats")}, ambiance: ${list("galerie/ambiance")} };`,
      ];
      return [...imports, ...body].join("\n");
    },

    /**
     * Précharge la photo d'en-tête de la page ouverte. index.html est le même pour toutes les routes
     * (SPA) : sans ce script, le navigateur ne découvre la photo qu'après avoir exécuté tout le JS.
     */
    transformIndexHtml: {
      order: "post",
      async handler(html, { bundle }) {
        const marker = "<!-- photos:preload -->";
        if (!html.includes(marker)) fail(`Repère ${marker} introuvable dans index.html.`);
        if (!bundle) return html.replace(marker, "");

        const assets = Object.values(bundle).filter((item) => item.type === "asset");
        const srcSets: Record<string, string> = {};
        for (const [route, name] of Object.entries(heroByRoute)) {
          const photo = library.site.find((item) => slug(item.name) === name);
          if (!photo) return fail(`Photo d'en-tête inconnue pour ${route} : ${name}.`);
          const sources: string[] = [];
          for (const { file, width } of photo.variants) {
            // Comparaison par contenu : Vite fusionne les images identiques, leur nom final peut donc venir d'une autre.
            const content = await readFile(file);
            const asset = assets.find((item) => Buffer.from(item.source).equals(content));
            if (!asset) return fail(`${name} (${width} px) est absente du build.`);
            sources.push(`/${asset.fileName} ${width}w`);
          }
          srcSets[route] = sources.join(", ");
        }

        const script =
          `(function(){var s=${JSON.stringify(srcSets)}[location.pathname.replace(/\\/+$/,"")||"/"];if(!s)return;` +
          `var l=document.createElement("link");l.rel="preload";l.as="image";l.setAttribute("fetchpriority","high");` +
          `l.setAttribute("imagesizes","100vw");l.setAttribute("imagesrcset",s);document.head.appendChild(l)})()`;
        return html.replace(marker, () => `<script>${script}</script>`);
      },
    },
  };
}
