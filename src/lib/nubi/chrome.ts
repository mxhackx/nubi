/* La portée que le chrome emprunte à la page.

   Le bandeau du haut, son déroulant, le tiroir mobile et le pied ne sont pas
   dans le `<main>` : ce sont des frères de lui, posés par le gabarit du
   groupe `(app)`. Rien de ce que la page déclare sur sa racine ne leur
   descend donc dessus par l'héritage, et le seul lien qui reste entre la
   couleur du lieu et l'écriture du chrome est cette table.

   Loi du 2026-10-20 : « sur les pages blanches ce soit blanc, et sur les
   pages noires ou avec les couleurs — comme ceux des espaces — tu utilises
   la couleur de la page ». Le chrome porte DONC les classes de portée de la
   page qu'il encadre, mot pour mot, et non une couleur inventée pour lui.

   La valeur de chaque ligne est celle du `<main>` de la page correspondante
   — `/terrasse` : `nubi-jour nubi-terrasse bg-blanc text-encre` ;
   `/restaurant` : `nubi-jour nubi-table …` ; `/club` : `nubi-club bg-noir
   text-ivoire`. Si une page change de surface, sa ligne change avec elle.
   Le contrôle se lit dans le DOM rendu : `tmp-check/portees.expr` compare
   `--nubi-or` et `--nubi-ivoire` du `<main>` à ceux du `header` et du
   `footer`, route par route. Une divergence n'est pas une nuance, c'est un
   chrome qui ment sur le lieu qu'il encadre.

   Deux pièges, mesurés avant d'écrire cette table :

   · le jeton `text-ivoire` figure dans la LISTE de nuit de `globals.css`
     (`[class~="text-ivoire"]`, à la suite du bloc de jour) : posé sur la
     racine d'un bandeau clair, il redéclare tout le scope sombre sur
     l'élément. C'est pourquoi les lignes de jour ci-dessus disent
     `text-encre`, et les lignes de nuit `text-ivoire` — jamais l'inverse.
   · `text-noir` (la racine de l'accueil) est lui aussi dans la liste de
     jour ; il n'est pas repris ici parce que le chrome n'a rien à peindre
     avec : `bg-blanc` suffit à lui donner les rôles clairs. */

/** Le jour de la marque : pierre blanche, écriture d'encre. */
const JOUR = "nubi-jour bg-blanc text-encre";

/** La nuit du site, sans portée de lieu. Aucune page secondaire ne la porte
    depuis la loi du 2026-10-21 (« tout en blanc, à part les pages des
    espaces ») ; elle reste la valeur d'un bandeau de photo ou d'un lecteur
    plein cadre, jamais celle d'une page. */
export const NUIT = "bg-noir text-ivoire";

/** Une ligne par page qui dit autre chose que le jour ordinaire. */
const PORTEES: Record<string, string> = {
  /* Les terrasses : le jour, et l'accent du dehors (l'or #8a6a1e, jamais le
     violet — loi du 2026-10-06 sur cette portée). */
  "/terrasse": "nubi-jour nubi-terrasse bg-blanc text-encre",
  /* La salle : le jour. Son bandeau et son pied ne portent PAS l'accent de la
     braise. Loi du 2026-10-21 : « la page resto gastro, je préfère que son
     header et son footer soit comme on le faisait avant » — le corps de la
     page garde `nubi-table` et son rouge, le chrome revient au jour de la
     marque. Le `nubi-table` n'est donc plus repris ici. */
  "/restaurant": JOUR,
  /* La boîte : la nuit du site, poussée vers le bleu de la piste, et le
     néon pour seule écriture d'accent. */
  "/club": "nubi-club bg-noir text-ivoire",
  /* L'agenda — le journal des rendez-vous — est le seul lieu de jour où le
     ciel reste la seconde température (`lumiere`, `dehors`, halo). La portée
     se lit ici parce que le bandeau survole des liens : il survole en bleu
     de mer, comme la page. */
  "/blog": "nubi-agenda nubi-jour bg-blanc text-encre",
  /* La fiche d'un rendez-vous est passée au jour avec le reste des pages
     secondaires (loi du 2026-10-21 : « tout en blanc, à part les pages des
     espaces ») — elle garde la température de l'agenda, mais sur la pierre. */
  "/events": "nubi-agenda nubi-jour bg-blanc text-encre",
};

/**
 * Les classes de portée que le bandeau et le pied doivent porter sur la page
 * courante. La correspondance se fait au segment de route, et non à l'égalité :
 * une rubrique porte la surface de son parent, sauf à le dire elle-même — d'où
 * la plus longue clé gagnante (`/carte/` sur `/carte`).
 */
export function porteeChrome(chemin: string): string {
  const cle = Object.keys(PORTEES)
    .filter(
      (route) => chemin === route || chemin.startsWith(route),
    )
    .sort((a, b) => b.length - a.length)[0];

  return PORTEES[cle] ?? JOUR;
}
