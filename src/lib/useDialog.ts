import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Comportement d'une fenêtre par-dessus la page (lightbox, menu mobile), tant que `open` est vrai :
 * Échap ferme, la touche Tab reste dans la fenêtre, la page derrière ne défile plus,
 * et le focus revient à l'élément d'origine à la fermeture.
 * `containers` : zones où le focus peut aller (ex. le menu et son bouton dans la navbar).
 */
export function useDialog(open: boolean, onClose: () => void, containers: RefObject<HTMLElement>[]) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const focusables = () =>
      containers.flatMap((ref) => (ref.current ? [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)] : []));

    focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const index = items.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? (index <= 0 ? items.length - 1 : index - 1) : (index + 1) % items.length;
      event.preventDefault();
      items[next].focus();
    };

    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      root.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
    // containers : des refs, stables d'un rendu à l'autre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}
