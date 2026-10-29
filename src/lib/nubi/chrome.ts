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

/* =========================================================
   LA PORTÉE QUE LE BANDEAU PREND DE LA BANDE DE TÊTE
========================================================= */

/* Ordre du 2026-10-27 : « mets le header en fond de l'image d'accueil », puis
   « fais-le sur toutes les pages ». Sur les routes listées ici, le bandeau ne
   se peint pas : la photographie du fronton le traverse, et il prend les
   écritures que cette photographie autorise.

   La valeur n'est PAS une déduction. Elle est mesurée, bande par bande, sur
   les trois zones que le chrome occupe à 1 440 px — la marque (x 24-164), la
   file des liens (x 640-1 200), les plaques (x 1 120-1 420) —, les 88 px du
   haut du cadre, glyphe exclu (`tmp-check/bandepix.mjs`). Une écriture claire
   (`nubi-nuit text-ivoire`) est prise quand la médiane de ces trois zones
   reste sous L 0,04 ; une écriture d'encre quand elle monte au-dessus de
   L 0,5. Entre les deux, la bande est METIS : le bandeau garde sa pierre, et
   la route n'est pas listée.

   · nuit tenue — `/` 0,002 › 0,003 ; `/club` 0,006 › 0,019 ; `/galerie` et
     `/about` et `/contact` 0,001 partout ; `/blog` et `/events` 0,001 › 0,025 ;
     `/privatisation` 0,019 › 0,037 ; `/book` 0,007 › 0,028 ;
   · jour tenu — `/terrasse` 0,633 › 0,766 (le ciel de midi), l'encre y tient
     12,95:1 au pire de la bande ;
   · MÉTRIS, DONC PIERRE — `/carte` l'était sous son ancien fond (plateau de
     fruits de mer) : la marque tombait sur une nappe de tissu blanc (L 0,566,
     l'ivoire y tenait 1,71) pendant que la file des liens tombait sur
     l'ardoise du plat (L 0,010). Elle est passée au fronton le 2026-10-28 avec
     la tablée rendue dans sa partie haute ;
     `/restaurant` : la moitié gauche du bandeau est le blanc de la page
     (L 1,000), la droite la photo de la salle (L 0,073). Aucune des deux
     écritures ne tient la bande entière, et aucune nappe ne sera peinte sur
     la photo pour l'obtenir — loi du 21-10.

   `nubi-inscription` est l'ombre locale des écritures de nuit : les mêmes
   zones tiennent 13,5 à 20,7:1 à la médiane mais retombent à 1,8 dans leurs
   5 % de pixels les plus clairs — un néon, une lampe. C'est l'outil que les
   onze frontons utilisent déjà pour écrire sur une photo ; il ne touche pas
   l'image, il porte l'écriture. Le ciel de `/terrasse` n'a pas de pixel
   sombre où cette loi s'appliquerait. */
const PORTEES_SUR_FRONTON: Record<string, string> = {
  "/": "nubi-nuit text-ivoire nubi-inscription",
  "/terrasse": "nubi-jour nubi-terrasse text-encre",
  "/club": "nubi-club nubi-nuit text-ivoire nubi-inscription",
  "/blog": "nubi-agenda nubi-nuit text-ivoire nubi-inscription",
  "/events": "nubi-agenda nubi-nuit text-ivoire nubi-inscription",
  "/galerie": "nubi-nuit text-ivoire nubi-inscription",
  "/privatisation": "nubi-nuit text-ivoire nubi-inscription",
  "/about": "nubi-nuit text-ivoire nubi-inscription",
  "/contact": "nubi-nuit text-ivoire nubi-inscription",
  "/book": "nubi-nuit text-ivoire nubi-inscription",
  /* `/carte` est entrée ici le 2026-10-28, avec sa photographie neuve : la
     tablée rendue dans sa partie haute ouvre le cadre sur le noir de la salle
     du bord d'en haut, là où le bandeau pose la marque, les liens et les
     plaques. Elle y était MÉTRISE sous l'ancien fond (plateau de fruits de
     mer), dont la nappe de tissu blanc tombait pile sous le logo. */
  "/carte": "nubi-nuit text-ivoire nubi-inscription",
};

/**
 * La portée que le bandeau prend de la bande de tête de la route courante, ou
 * `null` quand la page n'ouvre pas sur une image que le chrome peut traverser.
 * La correspondance suit la même règle que `porteeChrome` : plus longue clé
 * gagnante, une fiche d'événement hérite du journal.
 *
 * LA CLÉ `/` EST UN PIÈGE, ET ELLE EST MESURÉE : `chemin.startsWith("/")` est
 * vrai pour TOUTES les routes — `/carte` et `/restaurant` héritaient donc de
 * la nuit de l'accueil, et le bandeau y devenait transparent sur une page
 * blanche. La racine du site ne se reconnaît qu'à l'égalité stricte. (La
 * table `PORTEES` n'a pas ce piège : elle ne nomme pas `/`, et une route
 * inconnue y retombe sur `JOUR`.) */
export function porteeSurFronton(chemin: string): string | null {
  const cle = Object.keys(PORTEES_SUR_FRONTON)
    .filter(
      (route) =>
        route === "/" ? chemin === "/" : chemin === route || chemin.startsWith(route)
    )
    .sort((a, b) => b.length - a.length)[0];

  return cle ? PORTEES_SUR_FRONTON[cle] : null;
}
