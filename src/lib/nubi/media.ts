/* =========================================================
   NUBI — LES CLIPS

   Deux clips sur le site, et deux usages distincts : le fond animé du
   fronton de l'accueil, et la piste de `/club` lue DANS sa section par le
   bouton central. Le premier est muet, en boucle, sans lecteur ni contrôles ;
   le second se donne à entendre et à arrêter, donc il porte les contrôles
   natifs du navigation. Aucun des deux ne passe par un service tiers.

   Ils sont filmés au téléphone pour Instagram, donc en vertical ou en
   quasi-vertical. Rien n'est demandé à un service tiers : pas d'iframe
   Instagram, pas de CDN. Le fichier vit dans `public/videos/`, comme les
   photos vivent dans `public/images/`. La loi du catalogue de visuels tient
   donc ici : aucun visuel externe, l'identité passe par ce que le lieu a
   filmé lui-même.

   Le fichier du fronton se nomme `hero-reel.mp4`, celui de la piste
   `club-piste.mp4`. Ils doivent être :
     · H.264, sans piste audio (`-an`) pour le fronton — une clé qui joue du
       son au chargement d'une page est une faute ; la piste garde sa bande
       son, c'est elle qui est demandée ;
     · muet aussi côté balise (`muted` + `playsInline`) pour le fronton, seule
       condition qu'un navigateur accepte l'autoplay ;
     · court (5 à 8 s) et léger : mesuré, un fondu de 6 s en 1280 × 720 à
       0,5 Mbit/s pèse ~380 ko, et c'est déjà le quart du fronton ;
     · bouclable sans couture visible, puisque la boucle est ce que le
       regard verra le plus.
   La fabrication, à partir d'un reel téléchargé :
     ffmpeg -in <in>.mp4 -t 6 -an -vf "scale=1280:-2,fps=24" \
            -c:v libx264 -crf 30 -preset slow -movflags +faststart \
            public/videos/hero-nuit.mp4

   `NUBI_VIDEO_HERO` est la ligne à basculer pour le fronton : `null`, il est
   la photographie ; le chemin d'un fichier posé dans `public/videos/`, il
   devient le clip, la photographie restant son `poster` — donc sa première
   image, et son filet de sécurité si le clip ne charge pas. Elle s'est
   appliquée au-dessus de 768 px seuls (consigne du 2026-10-21) jusqu'au
   2026-10-28 : le brief « la video dois etre joue sur mobile aussi » lève
   cette garde, et le clip se donne à toutes les largeurs. `NUBI_VIDEO_CLUB`
   est son jumeau pour la piste.

   LA GARANTIE DE LECTURE, MESURÉE (20-10) — ce n'est pas le cadrage qui
   tient l'écriture, c'est le voile (`from-noir/90 via-noir/25 to-noir`) posé
   sur le média à `opacity-60`. Le pire point de la zone de titre ne laisse
   passer que 41 % du média brut. De là, un écran entièrement blanc en fond
   de fronton rend encore 4,35 pour le mot de 272 px (plancher 3), 5,38 pour
   le surtitre et 8,23 pour « Explorer » — mais 3,28 pour l'accroche de 18 px
   à 70 % d'ivoire, seule écriture du fronton sous son plancher. D'où la
   règle d'acceptation d'un clip : la bande derrière les écritures doit
   rester sous ~171/255 de moyenne brute, soit une scène de nuit. La photo
   actuelle y rend 19,31 / 8,33 / 7,87 / 10,32.

   L'EMPLACEMENT EST PEUPLÉ (2026-10-21). Les deux fichiers ci-dessous sont
   des séquences montées depuis les photographies de nuit du lieu — trois
   plans de 2,4 s, fondu enchaîné de 0,6 s, travelling avant de 7 %, H.264
   sans piste audio, 6,08 s et ~300 ko (`tmp-check/clip.sh` les rend en une
   commande). Ce ne sont plus des bouchons d'essai : chaque image qui passe
   est une image de NUBI.

   LE REEL EST VENU (2026-10-28) — brief « met ca en fond de l'acceuil
   (hero) », et le fichier est arrivé par la seule porte qui restait : la
   copie, pas le téléchargement. Le .mp4 du reel « ✨ Nubi pre-opening ✨ »
   (@nubi.bar, `DTyPAHej0yJ`) a été posé dans `public/videos/` sous le nom de
   `NUBI_VIDEO_HERO_REEL_CHEMIN`, et `NUBI_VIDEO_HERO` bascule dessus.

   Ce qui est pris dans le reel, et pourquoi : le fichier source fait 55 s,
   1 276 × 720, 25 i/s, avec une bande son et une carte de logo figée de 50 à
   55 s — cette carte ne se montre pas, elle clignoterait en boucle. Le plan
   retenu est le plus long plan continu du reel (11,12 s → 17,76 s, aucun fondu
   dedans), et il est coupé à son tour : deux convives filmés de dos remontent
   le chemin éclairé et entrent vers le néon. C'est exactement ce que le
   fronton dit — le lieu, et l'on y entre — et c'est un seul mouvement, donc
   une seule couture de boucle. Les 1,5 première seconde du plan sont retirées
   (12,60 s au lieu de 11,12 s) : la route, une voiture blanche et un
   deux-roues y tenaient la moitié du cadre, et le visiteur ne vient pas
   acheter une route. Les plans de 32-35 s et 47 s sont écartés sur la mesure :
   leur bande de lecture rend 99 à 105/255 de moyenne, contre 29 à 50 ici.

   La taille rendue : 5,17 s, 1 280 × 722, 24 i/s, H.264 yuv420p, SANS piste
   audio (`-an`), `+faststart`, crf 31 à 474 ko. Le crf 30 de la recette
   rendait 644 ko sur ce plan ; la nuit grainée coûte plus cher qu'un plan de
   jour, et 60 ko de plus ne se gagnent pas contre le banding d'un ciel noir.

   La photographie du fronton (`NUBI_IMAGES.nuitDuoSurPiste` depuis le
   2026-10-28, `exterieurSoiree` avant) n'est pas
   retirée : elle reste dessous, elle est le `poster` du clip et son filet de
   sécurité s'il ne charge pas. Elle n'est plus le fond des largeurs sous
   768 px depuis le 2026-10-28, où le clip se donne aussi au portable — à
   390 × 844, `object-cover` n'y laisse voir que 26 % de sa largeur, d'où le
   `object-position` calé sur les deux convives dans `page.tsx`.
========================================================= */

/** Le chemin du clip d'ambiance monté depuis les photographies de nuit du
    lieu (trois plans de 2,4 s, fondu de 0,6 s, travelling avant de 7 %, 6,08 s
    et ~300 ko — `tmp-check/clip.sh` le rend en une commande). Il n'est plus le
    fond du fronton depuis le 2026-10-28 ; il reste là pour y revenir, et le
    fichier n'existe pas dans `public/videos/` : il est à rendre. */
export const NUBI_VIDEO_HERO_CHEMIN = "/videos/hero-nuit.mp4";

/** Le reel `DTyPAHej0yJ` (« Nubi pre-opening », @nubi.bar), taillé le
    2026-10-28 sur son plan d'entrée, coupé à 12,60 s : 5,17 s, 1 280 × 722,
    24 i/s, muet, 474 ko.
     ffmpeg -ss 12.6 -t 5.16 -i <reel>.mp4 -an -vf "scale=1280:-2,fps=24" \
            -c:v libx264 -crf 31 -preset slow -pix_fmt yuv420p \
            -movflags +faststart public/videos/hero-reel.mp4 */
export const NUBI_VIDEO_HERO_REEL_CHEMIN = "/videos/hero-reel.mp4";

/** Le reel complet de la pré-ouverture (`pre_opening.mp4`, fourni le
    2026-11-04 : « mets ça en fond du hero »), coupé à 49,5 s pour retirer le
    carton final du logo — le fronton porte déjà la marque. 1 280 × 722,
    24 i/s, muet, ~3,1 Mo.
     ffmpeg -t 49.5 -i pre_opening.mp4 -an -vf "scale=1280:-2,fps=24" \
            -c:v libx264 -crf 34 -preset slow -pix_fmt yuv420p \
            -movflags +faststart public/videos/hero-pre-opening.mp4 */
export const NUBI_VIDEO_HERO_PRE_OUVERTURE_CHEMIN = "/videos/hero-pre-opening.mp4";

/** L'image tenue pendant le chargement du clip : un plan de la soirée, à 18 s. */
export const NUBI_VIDEO_HERO_AFFICHE = "/images/hero-pre-opening-affiche.webp";

/** Le clip du fronton, ou `null` sur la photographie. */
export const NUBI_VIDEO_HERO: string | null = NUBI_VIDEO_HERO_PRE_OUVERTURE_CHEMIN;

/* La même vidéo pour les téléphones (2026-11-05) : 640 px de large, sans
   piste son, 1,3 Mo contre 3,1. Elle n'est servie qu'avec la vidéo de
   pré-ouverture : si le fronton change de clip, elle se tait. */
export const NUBI_VIDEO_HERO_MOBILE: string | null =
  NUBI_VIDEO_HERO === NUBI_VIDEO_HERO_PRE_OUVERTURE_CHEMIN ? "/videos/hero-pre-opening-mobile.mp4" : null;

/** Le clip de la piste, lu DANS la section de `/club` par le bouton central.
    CHANGÉ LE 2026-10-28 — brief « utilise ca pour la video de la page de la
    boite » : le reel « Des moments qui comptent… » (@nubi.bar) le remplace,
    entier (12,24 s), et POUR LA PREMIÈRE FOIS AVEC SON — le clip d'ambiance
    monté depuis les photos n'avait qu'une piste vidéo, si bien que la loi du
    21-10 (« entre lire dans la section et lire sur insta, je préfère dans la
    section ») était tenue à l'image mais pas au son : on appuyait sur lire et
    rien ne s'entendait. 952 × 720 natif, 30 i/s, crf 30 + AAC 96k, 1,7 Mo.
    Le clip muet qu'il remplace reste dans `club-piste-ambiance.mp4`. */
export const NUBI_VIDEO_CLUB_CHEMIN = "/videos/club-piste.mp4";

export const NUBI_VIDEO_CLUB: string | null = NUBI_VIDEO_CLUB_CHEMIN;


