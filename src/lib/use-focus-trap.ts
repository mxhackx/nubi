import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/* Garde le focus clavier dans un panneau ouvert : Tab boucle, Échap ferme,
   et le focus revient sur le bouton qui l'a ouvert. */
export function useFocusTrap(
  ref: RefObject<HTMLElement | null>,
  actif: boolean,
  surFermeture?: () => void
) {
  const fermeture = useRef(surFermeture);

  useEffect(() => {
    fermeture.current = surFermeture;
  });

  useEffect(() => {
    const element = ref.current;

    if (!actif || !element) return;

    const panneau: HTMLElement = element;

    const ouvreur = document.activeElement as HTMLElement | null;
    const elements = () =>
      Array.from(panneau.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null
      );

    (elements()[0] ?? panneau).focus();

    function surTouche(event: KeyboardEvent) {
      if (event.key === "Escape") {
        fermeture.current?.();

        return;
      }

      if (event.key !== "Tab") return;

      const liste = elements();

      if (liste.length === 0) {
        event.preventDefault();

        return;
      }

      const premier = liste[0];
      const dernier = liste[liste.length - 1];
      const courant = document.activeElement;

      if (event.shiftKey && (courant === premier || !panneau.contains(courant))) {
        event.preventDefault();
        dernier.focus();
      } else if (!event.shiftKey && (courant === dernier || !panneau.contains(courant))) {
        event.preventDefault();
        premier.focus();
      }
    }

    document.addEventListener("keydown", surTouche);

    return () => {
      document.removeEventListener("keydown", surTouche);
      ouvreur?.focus?.();
    };
  }, [ref, actif]);
}
