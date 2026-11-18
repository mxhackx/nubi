const JOUR = "nubi-jour bg-blanc text-encre";

export const NUIT = "bg-noir text-ivoire";

const PORTEES: Record<string, string> = {
  "/terrasse": JOUR,
  "/restaurant": JOUR,
  "/club": "nubi-club bg-noir text-ivoire",
  "/blog": "nubi-agenda nubi-jour bg-blanc text-encre",
  "/events": "nubi-agenda nubi-jour bg-blanc text-encre",
};

export function porteeChrome(chemin: string): string {
  const cle = Object.keys(PORTEES)
    .filter(
      (route) => chemin === route || chemin.startsWith(route),
    )
    .sort((a, b) => b.length - a.length)[0];

  return PORTEES[cle] ?? JOUR;
}

/* Les pages où la maison ne prend pas de réservation */

const ROUTES_SANS_RESERVATION: string[] = [];

export function reservationOuverte(chemin: string): boolean {
  return !ROUTES_SANS_RESERVATION.some(
    (route) => chemin === route || chemin.startsWith(`${route}/`)
  );
}

/* La portée que le bandeau prend de la bande de tête */

const PORTEES_SUR_FRONTON: Record<string, string> = {
  "/": "nubi-nuit text-ivoire",
  "/club": "nubi-club nubi-nuit text-ivoire",
  "/blog": "nubi-agenda nubi-nuit text-ivoire",
  "/events": "nubi-agenda nubi-nuit text-ivoire",
  "/book": "nubi-nuit text-ivoire",
  "/galerie": "nubi-nuit text-ivoire",
  "/carte": "nubi-nuit text-ivoire",
  "/menu": "nubi-nuit text-ivoire",
  "/contact": "nubi-nuit text-ivoire",
  "/terrasse": "nubi-nuit text-ivoire",
  "/restaurant": "nubi-nuit text-ivoire",
};

export function porteeSurFronton(chemin: string): string | null {
  const cle = Object.keys(PORTEES_SUR_FRONTON)
    .filter(
      (route) =>
        route === "/" ? chemin === "/" : chemin === route || chemin.startsWith(route)
    )
    .sort((a, b) => b.length - a.length)[0];

  return cle ? PORTEES_SUR_FRONTON[cle] : null;
}

/* Le pied que la même photographie traverse */

const PIEDS_SUR_PHOTO: Record<string, string> = {};

export function porteePiedSurPhoto(chemin: string): string | null {
  const cle = Object.keys(PIEDS_SUR_PHOTO)
    .filter((route) => chemin === route || chemin.startsWith(`${route}/`))
    .sort((a, b) => b.length - a.length)[0];

  return cle ? PIEDS_SUR_PHOTO[cle] : null;
}
