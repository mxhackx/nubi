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

   Ce n'est pas non plus un reel. La loi du 2026-10-21 demande une vidéo
   d'Instagram en fond de fronton et une lecture DANS la section de la boîte ;
   les reels ne se téléchargent pas sans session connectée, et aucune
   identifiant n'a été fourni. Le geste de remplacement reste donc d'une
   copie : télécharger le reel, le tailler avec la commande de fabrication
   ci-dessus par-dessus le même chemin, et rien d'autre ne bouge dans le
   code.
========================================================= */

/** Le chemin où le déposer pour que la ligne du dessous bascule. */
export const NUBI_VIDEO_HERO_CHEMIN = "/videos/hero-nuit.mp4";

/** Le clip du fronton, ou `null` sur la photographie. */
export const NUBI_VIDEO_HERO: string | null = NUBI_VIDEO_HERO_CHEMIN;

/** Le clip de la piste, lu DANS la section de `/club` par le bouton central. */
export const NUBI_VIDEO_CLUB_CHEMIN = "/videos/club-piste.mp4";

export const NUBI_VIDEO_CLUB: string | null = NUBI_VIDEO_CLUB_CHEMIN;


