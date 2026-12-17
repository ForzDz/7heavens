import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { site } from "@/config/site";
import { normalizePath, notFoundMeta, pages } from "@/config/seo";

/** Crée la balise si index.html ne l'a pas, puis lui donne sa valeur. */
const setHead = (selector: string, create: () => HTMLElement, attribute: string, value: string) => {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
};

const meta = (key: "name" | "property", value: string) => () => {
  const element = document.createElement("meta");
  element.setAttribute(key, value);
  return element;
};

/**
 * Titre, description, canonical et og:url de la page ouverte (src/config/seo.ts).
 * index.html est le même fichier pour toutes les adresses : sans ce composant, toutes les pages
 * auraient le titre de l'accueil. Une adresse inconnue reçoit « noindex ».
 */
const PageMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = normalizePath(pathname);
    const page = pages[path];
    const { title, description } = page ?? notFoundMeta;
    const url = `${site.url}${path === "/" ? "/" : path}`;

    document.title = title;
    setHead('meta[name="description"]', meta("name", "description"), "content", description);
    setHead('meta[name="robots"]', meta("name", "robots"), "content", page ? "index, follow" : "noindex");

    if (page) {
      setHead('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", url);
      setHead('meta[property="og:url"]', meta("property", "og:url"), "content", url);
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }
  }, [pathname]);

  return null;
};

export default PageMeta;
