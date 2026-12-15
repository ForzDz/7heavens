import { lazy, type ComponentType } from "react";

const RELOAD_KEY = "lazy-page-reloaded";

/**
 * React.lazy, avec un rechargement de la page si le fichier JS est introuvable.
 * Après un nouveau déploiement, un visiteur dont la page était déjà ouverte demande
 * l'ancien fichier, qui n'existe plus : on recharge une fois pour obtenir la nouvelle version.
 */
export const lazyPage = (load: () => Promise<{ default: ComponentType }>) =>
  lazy(async () => {
    try {
      const page = await load();
      sessionStorage.removeItem(RELOAD_KEY);
      return page;
    } catch (error) {
      if (!sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, "1");
        window.location.reload();
        return new Promise<never>(() => {}); // La page se recharge : rien à afficher.
      }
      throw error;
    }
  });
