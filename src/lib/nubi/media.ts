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

   Le fichier du fronton se nomme `hero-nuit.mp4`, celui de la piste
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
   image, et son filet de sécurité si le clip ne charge pas. Elle ne s'applique
   qu'au-dessus de 768 px : la loi du portable garde la photographie sous le
   fronton (consigne du 2026-10-21). `NUBI_VIDEO_CLUB` est son jumeau pour la
   piste.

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

   Ce n'est pas non plus un reel. La loi du 2026-10-21 demandait une vidéo
   d'Instagram en fond de fronton ; celle du 2026-10-23 la nomme — le reel
   « ✨ Nubi pre-opening ✨ » de @nubi.bar, `DTyPAHej0yJ`. Le fichier n'est pas
   venu, et la porte est mesurée plutôt que supposée :
     · `yt-dlp` sur l'URL du reel → « Requested content is not available,
       rate-limit reached or login required » ;
     · la page publique `/reel/DTyPAHej0yJ/` et son `/embed/captioned/` ne
       rendent que la IMAGE de couverture (`og:image`, 640 × 640, la première
       image du clip) — aucune `browser_media_uri`, aucun `.mp4` dans 667 Ko
       de HTML ;
     · le navigateur, hors session : le lecteur reste à l'affiche, le clip
       n'est pas chargé.
   Un reel Instagram ne se télécharge donc pas ici sans session connectée. Ce
   qui l'emporte reste d'une copie : le fichier .mp4 du reel posé dans
   `public/videos/` sous le nom de `NUBI_VIDEO_HERO_REEL_CHEMIN`, taillé par la
   commande de fabrication ci-dessus, et `NUBI_VIDEO_HERO` basculé sur ce
   chemin — la photographie du fronton garde son rôle de `poster`, et le clip
   d'ambiance actuel reste là pour y revenir.
========================================================= */

/** Le chemin où le déposer pour que la ligne du dessous bascule. */
export const NUBI_VIDEO_HERO_CHEMIN = "/videos/hero-nuit.mp4";

/** Le reel `DTyPAHej0yJ` (« Nubi pre-opening », @nubi.bar) attend son fichier
    ici : `ffmpeg -in <reel>.mp4 -t 6 -an -vf "scale=1280:-2,fps=24"
    -c:v libx264 -crf 30 -preset slow -movflags +faststart` sur ce chemin, puis
    `NUBI_VIDEO_HERO` bascule de `NUBI_VIDEO_HERO_CHEMIN` à celui-ci. Rien
    d'autre ne bouge dans le code — ni balise, ni voile, ni loi du portable. */
export const NUBI_VIDEO_HERO_REEL_CHEMIN = "/videos/hero-reel.mp4";

/** Le clip du fronton, ou `null` sur la photographie. */
export const NUBI_VIDEO_HERO: string | null = NUBI_VIDEO_HERO_CHEMIN;

/** Le clip de la piste, lu DANS la section de `/club` par le bouton central. */
export const NUBI_VIDEO_CLUB_CHEMIN = "/videos/club-piste.mp4";

export const NUBI_VIDEO_CLUB: string | null = NUBI_VIDEO_CLUB_CHEMIN;


