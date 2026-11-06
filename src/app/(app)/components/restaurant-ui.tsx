"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  Camera,
  HomeIcon,
  Mail,
  Menu,
  Utensils,
  X,
  BookOpen,
  Music2,
  Sun,
  MapPin,
  ChevronDown,
  Wine,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { porteeChrome, porteePiedSurPhoto, porteeSurFronton, reservationOuverte } from "@/lib/nubi/chrome";
import { fetchNews, type ApiNews } from "@/lib/nubi/api";
import { prochaineSoiree } from "@/lib/nubi/inscriptions";
import { Instagram } from "./marques";
import { Monogramme } from "./nubi-ui";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

/* L'ordre de visite du lieu : dehors, la salle, la piste. Le même que sur
   l'accueil, dans le sommaire, le pied de page et la carte. */
const experienceLinks: NavLink[] = [
  {
    name: "Les Terrasses",
    href: "/terrasse",
    icon: Sun,
  },
  /* BRIEF DU 2026-10-27 — « déplace "Restaurant gastronomique" plus bas dans
     le menu Expériences ». La table descend d'un rang : l'ordre de la liste
     devient celui de la visite au sens large — le dehors d'abord, la nuit
     ensuite, la table entre les deux quand elle ouvre. La loi du 22-10 sur
     l'ordre des univers (`terrasse → restaurant → boîte`) reste celle des
     CARREAUX de l'accueil, qui montrent les trois lieux à plat ; le déroulant
     du bandeau, lui, est une file de portes, et une porte qui n'est pas
     encore ouverte se nomme après celles qu'on peut pousser. */
  {
    name: "Boîte de nuit",
    href: "/club",
    icon: Music2,
  },
  {
    name: "Restaurant",
    href: "/restaurant",
    icon: Utensils,
  },
];

/* LOI DU 2026-10-20 ter — le bandeau ne montre plus que la visite. Trois
   groupes, une seule liste :

   · `navBarre` : ce que la barre du haut porte elle-même, dans l'ordre du
     passage — l'entrée, la carte, l'agenda, le contact ;
   · `navPrivatisation` : privatiser, c'est réserver un lieu entier. La porte
     se range donc avec celle de la table, dans le groupe d'action, et non
     plus au milieu des pages qu'on lit ;
   · `navFormalites` : écrire et savoir qui nous sommes. Contact est monté
     dans la barre le 2026-10-30 ; « À propos » reste replié sous le
     déroulant, à son pied — il est lu une fois, pas huit par visite, et le
     pied le porte déjà.

   Huit écritures dans la barre, c'était cinq de trop pour une page qui s'lit
   en trois secondes. Le tiroir mobile, lui, continue de tout montrer. */

/* La galerie reste l'entrée du déroulant « L'expérience » (ordre du
   2026-10-22), mais elle quitte la barre du haut : ORDRE DU 2026-10-30 —
   « remplace galerie par contact dans le header principal (pas
   l'expérience) ». La barre porte donc Contact, et le second étage du
   déroulant continue de porter Galerie. */
const navGalerie: NavLink = {
  name: "Galerie",
  href: "/galerie",
  icon: Camera,
};

const navContact: NavLink = {
  name: "Contact",
  href: "/contact",
  icon: Mail,
};

const navBarre: NavLink[] = [
  {
    name: "Accueil",
    href: "/",
    icon: HomeIcon,
  },
  {
    name: "La carte",
    href: "/carte",
    icon: Wine,
  },
  /* 2026-11-04 — « retire la galerie de L'expérience, mets-la directement
     dans le header » : elle quitte le déroulant pour la barre. */
  navGalerie,
  {
    name: "À la une",
    href: "/blog",
    icon: BookOpen,
  },
  navContact,
];

/* Une porte de la barre, dans son état « où suis-je ? ». Extraite parce
   qu'ORDRE DU 2026-10-27 (« mets Accueil avant L'expérience ») : la rangée
   n'est plus un seul `map`, « Accueil » se rend avant le déroulant et les
   trois autres après. Le gabarit reste un seul tenant. */
function PorteDeBarre({
  link,
  pathname,
}: {
  link: NavLink;
  pathname: string;
}) {
  const { name, href } = link;
  const active = pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`
        group relative
        py-3
        text-[12px]
        font-medium
        uppercase
        tracking-[0.2em]
        transition-colors duration-300
        ${active ? "text-ivoire" : "text-ivoire/70 hover:text-ivoire"}
      `}
    >
      {name}

      <span
        className={`
          absolute
          bottom-1
          left-0
          h-px
          bg-ivoire
          transition-all duration-300
          ${active ? "w-full" : "w-0 group-hover:w-full"}
        `}
      />
    </Link>
  );
}


/* « À propos » est retiré le 2026-11-04 : l'accueil présente le lieu. */
const navFormalites: NavLink[] = [navContact];

/* L'étage « Le lieu » du déroulant, à la place des formalités. Ordre du
   2026-10-22 : « dans L'expérience, à la place de Contact, mets Galerie ».
   Contact n'est pas retiré du chrome — le tiroir mobile le parcourt encore
   (`mainNavLinks`), le pied le porte, et `/contact` reste sa page. C'est le
   panneau qui change d'étage : il montre ce qu'on regarde (la galerie) avant
   ce qu'on écrit. */

/* La liste complète, dans l'ordre de visite : le tiroir mobile et toute
   reprise future la parcourent entière. */
const mainNavLinks: NavLink[] = [
  ...navBarre,
  ...navFormalites.filter(
    (lien) => !navBarre.some((porte) => porte.href === lien.href)
  ),
];


/* =========================================================
   NUBI — DIRECTION ARTISTIQUE
========================================================= */

const charcoal = "#0A0A0B";
const charcoalDeep = "#050505";
const ivory = "#EEF3F7";
const ivoryMuted = "#D2D9DC";
const botanical = "#2a0b3f";
const botanicalDeep = "#0C0620";
const gold = "#B155DD";
const yellow = "#46BCE4";

/* =========================================================
   LE BANDEAU SE POSE AU SOMMET DU DOCUMENT, IL N'EST PLUS FIXÉ
========================================================= */

/* Ordre du 2026-10-27, en trois temps : « essaie de mettre le header en fond de
   l'image d'acceuil » ; « fais le sur toutes les pages voir tu peux retirer le
   header quand on defile » ; « sur toutes les pages je veux que le header ne
   soit plus fixed ».

   LE TIERS TEMPS DÉFAIT LE SECOND, ET MIEUX : un bandeau qu'on repliait d'un
   `translate-y` en descente était une rustine posée sur la cause. La cause,
   c'est `fixed` : un bandeau cloué à l'écran ne quitte jamais la scène, il
   faut le lui demander. `absolute inset-x-0 top-0` le rend au document — il
   tient ses 88 px au sommet, la photographie passe dessous, et la première
   descente l'emporte. « Retirer le header quand on défile » se lit donc sans
   un écouteur de scroll, sans un seuil d'intention, sans un état de plus.

   CE QUE LE DÉFILEMENT NE PEUT PLUS DIRE : la portée du bandeau se choisissait
   en mesurant si la bande de tête occupe encore la réserve des 88 px. Avec un
   bandeau posé dans le document, la question n'a plus de réponse variable —
   le bandeau et sa bande appartiennent aux mêmes 88 premiers rangs et ne se
   quittent jamais. L'observateur géométrique (`IntersectionObserver`,
   `rootMargin: "-88px"`) n'avait plus rien à observer, et son `MutationObserver`
   veille de parution avec lui : les deux sont retirés, et la portée redevient
   une simple lecture de route. Le marqueur `data-nubi-chrome="fronton"`, lui,
   reste posé par les pages : c'est la déclaration du DOM, et c'est ce que le
   contrôle lit (`tmp-check/fronton2.expr`, route par route) pour vérifier
   qu'aucune ligne de la table n'a oublié sa bande.

   LE PIÈGE QUI DISPARAÎT AVEC LE `translate`, ET QUI REVIENT SI LE BANDEAU
   EST FIXÉ DE NOUVEAU : le tiroir mobile et le déroulant sont des enfants DU
   `<header>` peints en `fixed inset-0`. Transformer le bandeau — ou lui donner
   un `will-change: transform` — le promeut en bloc contenant de ses propres
   panneaux : le tiroir tombe à 88 px de haut et se glisse hors écran avec son
   déclencheur. Ici, rien ne transforme le bandeau, donc rien ne l'offre.

   CE QUI RESTAIT FAUX AVANT CES ORDRES, ET MESURÉ : les bandes de tête
   commençaient à y = 88 — le spacer peignait 88 px par-dessus la photographie,
   et le bandeau opaque posait sa pierre dessus, soit 9,8 % du cadre perdu à
   1 440 × 900. La réserve n'a pas été volée : elle est DESCENDUE dans chaque
   bande de tête (`min-h` +88 px, `pt` +88 px, au pixel près), et comme
   l'écriture de ces bandes est calée en bas, son bord, ses portes clouées et
   la jointure d'après ne bougent pas d'un rang.

   CE QUE LA PORTÉE EMPRUNTÉE NE PEINT PAS : pas d'`bg-*`. Le bandeau devient
   transparent et la liste de nuit de `globals.css` fait le reste :
   `--nubi-ivoire` remonte au blanc, `--nubi-marque` vire le logo,
   `--nubi-chrome` rend le déroulant et le tiroir à l'encre — des panneaux
   sombres, posés sur une scène sombre. La valeur de chaque route est mesurée
   zone par zone sur les 88 px du haut, dans `src/lib/nubi/chrome.ts` :
   `porteeSurFronton` rend `null` sur une bande métrise (`/restaurant` l'était,
   et elle y gardait sa pierre). Depuis le dépouillement de cette page le
   2026-10-29 au soir, elle est au fronton comme les autres : la pierre ne
   reste que là où la table ne nomme aucune route. Le filet du bas reste à
   7 % d'ivoire : sur le fronton d'accueil la photographie rend une luminance
   médiane de 0,002 (16/255) et l'ivoire y tient 20,3:1 ; 7 % de blanc sur un
   tel fond ne se lit pas, et une bande de tête n'a pas de couture à marquer.

   LE PIED, LUI, NE PRÊTE TOUJOURS RIEN : la loi du 21-10 disait « le header ET
   le footer » parce que la bande de nuit était à mi-descente et que le pied
   pouvait la toucher. Une bande de tête ne descend pas sous le pied : l'appel
   ne lui est pas fait.

   CE QUE LE VISITEUR PERD, ET IL FAUT LE DIRE : depuis cet ordre, la
   navigation — et la porte « Réserver » du chrome — n'existe qu'aux 88
   premiers rangs du document. Sur une page de 5 555 px, les 98 % d'après se
   lisent sans elle. Depuis le 2026-10-29, la réservation rapide prend le
   relais passé cette bande, et la plaque WhatsApp du bas a disparu. Le
   rappel se fait par les portes du corps de page (`ReserveBanner`, les
   portes de lieu), pas par un bandeau qui reviendrait en fixe. */

/* =========================================================
   HEADER
========================================================= */

export function Header() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileExpOpen, setMobileExpOpen] = useState(false);

  const pathname = usePathname();
  /* La surface et l'accent du lieu, tels que la page les dit elle-même — sauf
     sur une route à bande de tête mesurée, qui les dit mieux que la page. La
     table suffit : le bandeau est dans le document, il n'a plus à suivre sa
     bande du coin de l'œil. */
  const portee = porteeSurFronton(pathname) ?? porteeChrome(pathname);
  /* Loi du 2026-10-29 (soir) : « le header du resto est différent des autres,
     change ». Les portes de réservation rentrent dans la rangée — la liste
     `ROUTES_SANS_RESERVATION` de `chrome.ts` est vide, et le bandeau de
     `/restaurant` porte les mêmes deux plaques que les dix autres. Le corps de
     la page a perdu ses quatre bandes le même soir : c'est le hero qui dit
     l'ouverture prochaine. */
  const reservationPossible = reservationOuverte(pathname);
  /* Le tiroir parcourt la liste entière, « Privatisation » comprise. Une page
     fermée à la privatisation ne la garde donc pas là : ç'aurait été la même
     porte, dessinée une rangée plus bas. */
  /* 2026-11-04 — le bouton « Privatisation » est retiré du bandeau et du
     tiroir : la privatisation vit dans le parcours de `/book`. */
  const autresLiens = mainNavLinks.slice(1);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* =========================================================
     LA BARRE ROSE — ordre du 2026-11-04
     « met une petite barre rose sur le dernier evenement en haut du header »,
     précisé : « en haut du header avec un bouton croix fermer, et c'est juste
     pour dire de s'inscrire a l'evenement » ; puis « la bande rose et tout le
     header tienne sur toute la hauteur », « la bande rose doit s'afficher sur
     mobile aussi » ; et tranché le soir même : « la bande rose est sense etre
     avant le header ». Elle n'est donc plus une écriture posée sur la
     photographie : elle est le premier rang du document, y = 0, et le bandeau
     descend de 88 px à `top-8` sous elle.

     CE QU'ELLE DIT : la prochaine soirée qui prenne encore des noms, et la
     porte pour s'y inscrire. Le mot d'accueil n'est pas là — « le bienvenue
     n'est pas sense etre dans la bande rose » ; il tient le fronton de
     l'accueil, à la place du mot NUBI géant (`page.tsx`). `prochaineSoiree()`
     (`lib/nubi/inscriptions.ts`) garde la main sur le rang — la barre ne
     décide rien, elle ne fait que tendre la porte.

     ELLE N'EST QUE SUR L'ACCUEIL : « c'est sur le hero de l'acceuil ». Les dix
     autres routes gardent leur bande de tête telle qu'elle a été réglée, et la
     requête n'est même pas partie hors de `/` — une barre qui ne se montre
     nulle part ne doit pas coûter douze appels à la base.

     POURQUOI ELLE SE CHARGE ICI ET NON DANS LE SERVEUR : le bandeau est client.
     La faire venir du serveur rendrait les onze pages dynamiques pour une ligne
     de 32 px ; elle lit donc `/api/news` comme l'accueil le fait, une fois, et
     se tait si la requête échoue. L'URL nue ne sert que du `PUBLISHED`.

     ELLE EST `absolute`, COMME LE BANDEAU : posée en flux elle eût poussé la
     photographie d'un rang, et `transform` est le piège documenté — les
     panneaux `fixed` du bandeau (tiroir, déroulant) tomberaient dedans. Trois
     choses suivent donc son existence, chacune par la seule propriété qui
     compte : le bandeau (`top-0` → `top-8`), la réserve du tiroir
     (`pt-[88px]` → `pt-[120px]`) et sa croix (`top-6` → `top-10`), qui est peint
     par le panneau à `z-[62]` et doit dégager les 32 px de la barre pour
     rester cliquable.

     « TOUTE LA HAUTEUR », SANS ARITHMÉTIQUE : le fronton de l'accueil se
     réserve déjà 168 px de haut (`pt-[168px]`, dont 88 pour le bandeau). 32 px
     de plus y tiennent, `min-h-dvh` n'est pas touché et aucune autre page n'a
     à savoir que la barre existe.

     ELLE SE FERMET D'UNE CROIX ET NE REVIENT PAS : la marque de fermeture est
     `localStorage`, et elle porte le slug de la soirée. Une soirée neuve
     reprend donc sa barre sur-le-champ — ce n'est pas la barre qu'on a
     rangée pour toujours, c'est cette annonce-là. */
  const [soiree, setSoiree] = useState<ApiNews | null>(null);
  const [soireeFermee, setSoireeFermee] = useState(false);

  const surAccueil = pathname === "/";

  useEffect(() => {
    if (!surAccueil) return;

    let vivant = true;

    fetchNews()
      .then((news) => {
        const prochaine = prochaineSoiree(news);

        if (!vivant || !prochaine) return;

        try {
          if (
            window.localStorage.getItem(`nubi-soiree-${prochaine.slug}`) ===
            "fermee"
          ) {
            return;
          }
        } catch {
          /* la barre se montre */
        }

        setSoiree(prochaine);
      })
      .catch(() => {
        /* aucune donnée lue : la barre ne se montre pas */
      });

    return () => {
      vivant = false;
    };
  }, [surAccueil]);

  const bandeDeSoiree = soiree !== null && !soireeFermee;

  function fermerBandeDeSoiree() {
    setSoireeFermee(true);

    if (!soiree) return;

    try {
      window.localStorage.setItem(`nubi-soiree-${soiree.slug}`, "fermee");
    } catch {
      /* la fermeture ne tient que la visite */
    }
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  /* Le déclencheur s'allume pour tout ce que son panneau porte désormais :
     les trois univers et l'étage « Le lieu ». Une porte pliée sous le
     déroulant qui ne l'allume pas laisse la barre muette sur sa propre page. */
  const isExperienceActive = experienceLinks.some(
    (link) => link.href === pathname
  );

  return (
    <>
      {/* =========================================================
          LA BARRE ROSE DU FRONTON
      ========================================================= */}

      {/* Elle se pose AU SOMMET DU DOCUMENT, y = 0, devant les 88 px du bandeau
          (« la bande rose est sense etre avant le header »). Elle est
          `absolute` et non en flux : posée en flux elle eût poussé la
          photographie d'un rang, et le bandeau — `absolute` lui aussi — ne se
          fût pas déplacé avec elle. C'est donc son `top` à elle qui dit 0, et
          le `top` du bandeau qui passe à `top-8` sous elle.

          Elle se montre sur mobile comme sur PC : `h-8` à toutes les largeurs,
          sans `hidden`. Seul son libellé de rubrique se retire sous 560 px,
          pour que le titre de la soirée garde sa place et ne setruncate pas
          dès le premier mot.

          Z-49 : sous le bandeau (`z-50`), au-dessus de la photographie. Elle ne
          peut donc ni manger une porte du chrome, ni se faire manger par lui.
          Le tiroir mobile (`z-[62]`) et le déroulant, eux, la recouvrent — un
          panneau ouvert est une surface pleine, il ne se lit pas à travers.

          PAS DE RAYON, PAS DE FILET, PAS DE VOLET : un aplat de 32 px, écrit en
          10 px. « diminue la taille surtout » — la barre est passée de 40 px à
          32 px et son écriture de 12 px à 10 px, porte comprise.

          ELLE NE CLIGNOTE PAS : le mot d'accueil frappé lettre à lettre a quitté
          la barre pour le fronton de l'accueil ; il ne reste ici qu'une ligne
          lue d'un coup et une porte. */}
      {bandeDeSoiree && soiree && (
        <div className="nubi-bande-soiree absolute inset-x-0 top-0 z-[49] flex h-8 w-full items-center gap-3 px-4 md:px-6 lg:px-10">
          <Link
            href={`/events/inscription?soiree=${soiree.slug}`}
            className="group flex min-w-0 flex-1 items-center gap-3"
          >
            <span className="hidden shrink-0 text-[10px] font-medium uppercase tracking-[0.3em] opacity-70 min-[560px]:inline">
              Prochaine soirée
            </span>

            <span className="min-w-0 truncate text-[10px] font-medium uppercase tracking-[0.18em]">
              {soiree.title}
            </span>

            <span className="nubi-bande-soiree-porte ml-auto inline-flex shrink-0 items-center gap-1.5 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]">
              S&apos;inscrire

              <ArrowRight className="h-2.5 w-2.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </Link>

          <button
            type="button"
            onClick={fermerBandeDeSoiree}
            aria-label="Fermer l'annonce de la soirée"
            className="
              shrink-0
              -mr-1
              inline-flex
              items-center justify-center
              p-1
              transition-opacity duration-300
              hover:opacity-70
            "
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* =========================================================
          HEADER SPACER
      ========================================================= */}

      {/* Le bandeau n'est plus `fixed` (ordre du 2026-10-27 : « sur toutes les
          pages je veux que le header ne soit plus fixed ») : il est posé au
          sommet du DOCUMENT, et c'est la page qui le remporte en défilant. Il
          reste hors flux, donc la réserve de 88 px est toujours nécessaire —
          sinon la première ligne de la page passerait sous lui.

          Sauf sur les routes à bande de tête mesurée (« mets le header en fond
          de l'image d'acceuil », puis « fais le sur toutes les pages ») : là,
          la photographie doit monter jusqu'à y = 0 et le bandeau la traverse.
          La réserve n'est pas supprimée pour rien, elle est DESCENDUE dans la
          bande : son `pt` prend 88 px de plus, au pixel près, et son `min-h`
          rend la hauteur que `100vh - 88px` mesurait avant. Le bas du cadre,
          les portes clouées en pied et la première jointure ne bougent donc pas
          d'un rang — vérifié dans le DOM, pas à l'œil.

          La condition est la table : le spacer vit dans le flux et ne peut pas
          dépendre de la position du visiteur — ni, désormais, de la position du
          bandeau lui-même. */}
      {/* La réserve prend le fond de la page : sous le verre du bandeau, une
          réserve transparente laissait voir le noir du gabarit (2026-11-04). */}
      {porteeSurFronton(pathname) === null && (
        <div className={`${portee} h-[88px]`} aria-hidden="true" />
      )}

      {/* =========================================================
          HEADER
      ========================================================= */}

      {/* Le bandeau prend la surface de la page qu'il encadre (loi du
          2026-10-20) : `portee` porte mot pour mot les classes de portée du
          `<main>` — la pierre blanche et l'encre sur une page de jour, la
          nuit et l'ivoire sur `/club` ou `/galerie`, et par-dessus cela
          l'accent du lieu (`nubi-terrasse` rend l'or du dehors, `nubi-table`
          la braise de la salle, `nubi-club` le néon de la piste).

          Opaque, sans glace, PARTOUT SAUF DERRIÈRE UNE BANDE DE TÊTE MESURÉE
          (ordre du 2026-10-27) : la portée empruntée ne dit aucune peinture —
          `nubi-nuit text-ivoire` sur une nuit, `nubi-jour nubi-terrasse
          text-encre` sur le ciel de midi. Ce n'est pas le bandeau qui
          s'assombrit, c'est l'image qui le traverse — loi et mesure ci-dessus,
          route par route dans `src/lib/nubi/chrome.ts`. Le filet du bas est
          retiré (ordre du 2026-10-28, « retire la ligne separatrice entre le
          header et le hero ») : il coupait la bande de tête en deux, alors que
          la bande est précisément ce qui tient le bandeau debout sur l'image.
          Il ne se voyait d'ailleurs que sur les faces de jour — 7 % d'encre sur
          la pierre blanche ; 7 % d'ivoire sur une photographie à 16/255 ne
          rendait rien. Rien ne le remplace : la limite du bandeau est son
          hauteur de 88 px, pas un trait.

          `absolute` et non `fixed` : le bandeau tient ses 88 px au sommet du
          document et s'en va avec lui. C'est la réponse la plus simple à « tu
          peux retirer le header quand on défile » — et la plus franche : rien
          ne le retient à l'écran, donc rien n'a besoin de le cacher. Le
          tiroir et le déroulant, eux, restent `fixed` : ils se peignent sur
          l'écran et non sur le document, et aucun `transform` ne descend sur
          eux (loi ci-dessus).

          Le `transition-colors` n'est pas un ornement : la portée change au
          fil des routes, et un aplat qui passe du blanc à la transparence d'un
          coup de classe se lit comme un clignotement. `will-change` n'y figure
          pas, et `translate` non plus : le bandeau n'a plus rien à replier. */}
      {/* 2026-11-04 — « le header, applique-lui un fond glassmorphism » : un
          verre dépoli, sombre sur les photographies de nuit, clair sur les
          pages de jour (`.nubi-verre-*`, dans `globals.css`). */}
      <header
        className={`
          ${portee}
          ${portee.includes("nubi-nuit") ? "nubi-verre-nuit" : "nubi-verre-jour"}
          absolute inset-x-0 z-50
          ${bandeDeSoiree ? "top-8" : "top-0"}
          h-[88px]
          transition-colors duration-500
        `}
      >
        <div className="mx-auto flex h-full max-w-[1500px] items-center px-5 md:px-8 lg:px-10">

          {/* =====================================================
              LOGO
          ===================================================== */}

          <Link
            href="/"
            aria-label="NUBI — accueil"
            aria-current={pathname === "/" ? "page" : undefined}
            className="group relative flex shrink-0 items-center"
          >
            {/* Sous 640 px, la place est au marquage réduit. La charte (p. 9)
                donne la « version icône » pour « les profils sociaux, favicons
                et marquages réduits » : à 56 px de boîte, le mot de quatre
                lettres tombait à 24 px de haut et le trait de Revolve avec.
                Le sceau, lui, est un SVG — il prend `currentColor`, donc
                l'ivoire du bandeau, et reste net à toute densité.

                SANS ANNEAU depuis le 2026-10-28 (« le cercle autour du N sur
                l'icone pour mobile retire ») : le N se lit seul. La boîte ne
                bouge pas — l'anneau ne dessinait pas le N, il l'encadrait —,
                donc la lettre garde ses 26 px de haut. Le sceau complet, avec
                son anneau, reste la marque de la charte ailleurs (favicon,
                pied de page) ; seul ce marquage réduit du bandeau s'en passe. */}
            <Monogramme
              anneau={false}
              className="h-11 w-11 transition-opacity duration-500 group-hover:opacity-70 sm:hidden"
            />
            {/* Le mot NUBI est la marque dessinée, et c'est la surface du
                bandeau qui dit si elle doit virer à l'encre (`brightness(0)`,
                le jour) ou rester blanche (la nuit) : le filtre se lit du rôle
                `--nubi-marque`, jamais d'une classe posée ici.

                VECTORISÉ LE 2026-10-27 — brief « corriger le logo qui apparaît
                pixelisé ». La source était un PNG de 336 × 146 servi par le
                optimiseur d'images au titre de `width=70` : il en demandait une
                variante de 96 px de large, que la boîte de 56 px de côté
                écrasait ensuite à 56 × 24 par `object-contain`. Sur un écran 2×
                il fallait 112 px de trait pour 96 rendus, et le mot perdait ses
                angles. Le tracé vectoriel de `/logo.svg` (2,8 ko, vérifié contre
                ce même PNG le 23-10 : recouvrement doux 0,96, masse d'encre
                0,999) rend la même géométrie à toute densité.
                La boîte ne bouge pas : `h-14 w-14 object-contain` reste un
                cadre de 56 px où le mot de rapport 2,3 se pose à 24 px de haut,
                exactement ce que voyait le filet d'accueil posé sous la marque
                — ni la hauteur du bandeau ni la position de son trait ne se
                déplacent. */}
            <img
              src="/logo.svg"
              alt="NUBI"
              className="
                hidden h-14 w-14
                object-contain
                [filter:var(--nubi-marque,none)]
                transition-all duration-500
                group-hover:opacity-70
                sm:block
              "
            />

            {/* =====================================================
                LE FILET D'ACCUEIL — ABROGÉ LE 2026-10-28

                Loi du 2026-10-26 : la barre avait « Accueil » en première
                porte ET un logo qui mène à la même page ; la porte était
                retirée et le « où suis-je ? » descendait sur la marque, par un
                filet `h-px bg-or` posé à 13 px du bas de sa boîte de 56 px.

                L'ordre du 2026-10-27 (« mets Accueil avant L'expérience ») a
                remis la porte dans la rangée : la marque n'est plus le seul
                endroit qui dise la page, elle en est le doublon. Le filet de
                la porte active se peint à 29 px du bas de sa boîte de 38 px,
                exactement la hauteur que prenaient les portes avant.

                Il ne se peint d'ailleurs plus nulle part : `bg-or` est un rôle
                et, sur la surface d'accueil du bandeau, il rend le violet de la
                plaque — mesuré `rgb(177, 85, 221)` sous « Accueil ». Le trait
                qu'on retirait du logo était donc exactement celui de la porte,
                peint deux fois à la même place. Rien ne le remplace.
            ===================================================== */}
          </Link>

          {/* =====================================================
              DESKTOP

              `gap-10 → gap-8` ici, `gap-8 → gap-6` sur la rangée : le
              bandeau se resserre avec le nombre de portes, sinon le vide
              absorbe ce que les retraits apportent.

              RETOUR DU 2026-10-26 — la première porte, « Accueil », est
              retirée de cette rangée : le logo, à l'extrémité gauche du même
              bandeau, mène déjà à `/`, et une destination ne se nomme pas
              deux fois à trois secondes de lecture. Le repère « où suis-je ? »
              est descendu sous la marque (voir le filet d'accueil, ci-dessus).
          ===================================================== */}

          <div className="ml-auto hidden items-center gap-8 min-[1200px]:flex">

            <nav className="flex items-center gap-6">

              {/* ORDRE DU 2026-10-27 — « mets Accueil avant L'expérience » : la
                  porte du haut de la maison ouvre la rangée, le déroulant vient
                  ensuite. `navBarre` garde son ordre de visite (Accueil en
                  tête), c'est le rendu qui se coupe en deux étages. */}

              {navBarre
                .slice(0, 1)
                .map((link) => (
                  <PorteDeBarre
                    key={link.href}
                    link={link}
                    pathname={pathname}
                  />
                ))}

              {/* =================================================
                  EXPERIENCE
              ================================================= */}

              <div className="relative" ref={dropdownRef}>

                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  onMouseEnter={() => setDropdownOpen(true)}
                  className={`
                    group relative
                    flex items-center gap-2
                    py-3
                    text-[12px]
                    font-medium
                    uppercase
                    tracking-[0.2em]
                    transition-colors duration-300
                    ${
                      isExperienceActive
                        ? "text-ivoire"
                        : "text-ivoire/70 hover:text-ivoire"
                    }
                  `}
                >
                  L&apos;Expérience

                  <ChevronDown
                    className={`
                      h-3 w-3
                      transition-transform duration-300
                      ${dropdownOpen ? "rotate-180" : ""}
                    `}
                  />

                  <span
                    className={`
                      absolute
                      bottom-1
                      left-0
                      h-px
                      bg-ivoire
                      transition-all duration-300
                      ${
                        isExperienceActive
                          ? "w-full"
                          : "w-0 group-hover:w-full"
                      }
                    `}
                  />
                </button>

                {/* DROPDOWN */}

                {dropdownOpen && (
                  <div
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="
                      absolute
                      left-1/2
                      top-full
                      mt-3
                      w-[210px]
                      -translate-x-1/2
                      overflow-hidden
                      border
                      border-ivoire/10
                      bg-chrome
                      p-1.5
                      shadow-[0_25px_60px_-24px_rgb(10_10_11/0.28)]
                    "
                  >

                    {/* SMALL LABEL */}

                    <div className="px-3.5 pb-2 pt-2.5">

                      <span className="font-revolve text-[9px] uppercase tracking-[0.26em] text-ivoire/60">
                        Les univers NUBI
                      </span>

                    </div>

                    <div className="h-px bg-ivoire/[0.07]" />

                    {experienceLinks.map(
                      ({ name, href, icon: Icon }) => {
                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setDropdownOpen(false)}
                            className={`
                              group/item
                              relative
                              flex items-center gap-3
                              whitespace-nowrap
                              px-3.5 py-2.5
                              text-[11px]
                              uppercase
                              tracking-[0.1em]
                              transition-all duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                              }
                            `}
                          >

                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire/45 group-hover/item:text-or"
                                }
                              `}
                            />

                            <span>{name}</span>

                            <ArrowRight
                              className="
                                ml-auto
                                h-3.5 w-3.5
                                opacity-0
                                -translate-x-2
                                transition-all duration-300
                                group-hover/item:translate-x-0
                                group-hover/item:opacity-100
                              "
                            />

                          </Link>
                        );
                      }
                    )}


                  </div>
                )}
              </div>

              {/* =================================================
                  AUTRES PORTES DE LA BARRE

                  La barre rend `navBarre` EN ENTIER, « Accueil » compris :
                  consigne du 2026-10-27 (« mets une partie Accueil sur le
                  header »). Elle était retirée par `.slice(1)` parce que le
                  logo renvoie déjà chez soi — mais le logo se lit comme une
                  marque, pas comme un onglet, et la page d'accueil restait
                  sans nom dans la barre. Privatisation est descendue au
                  groupe d'action, « À propos » se replie sous le déroulant,
                  et Contact a pris la place de la galerie dans la barre
                  (ordre du 2026-10-30).

                  Second temps du même jour : « Accueil » passe AVANT le
                  déroulant (ci-dessus), cette rangée ne garde donc que la
                  suite — `slice(1)`, même gabarit `PorteDeBarre`.
              ================================================= */}

              {navBarre
                .slice(1)
                .map((link) => (
                  <PorteDeBarre
                    key={link.href}
                    link={link}
                    pathname={pathname}
                  />
                ))}

            </nav>

            {/* =====================================================
                ACTIONS

                Brief du 2026-10-27 : « Revoir le bouton Privatisation Nubi :
                utiliser un carré violet, dans le même style que le bouton
                Réserver ». Privatisation porte donc la même plaque que la
                réservation — rectangle droit, `--nubi-plaque` du lieu, aucune
                rondeur — et n'en diffère que par ce qu'il manque : la flèche.
                C'est elle qui reste le geste principal, la plaque seule ne
                suffit plus à hiérarchiser deux portes identiques.

                La couleur n'est pas posée ici : `--nubi-plaque` est le violet
                de la nuit et son mélange à l'encre le jour (72 %), donc les
                deux surfaces rendent un carré violet, plus ou moins éclairé.
            ===================================================== */}

            {reservationPossible && (
            <div className="ml-1 flex items-center gap-4">

              {/* RESERVER */}

              <Link
                href="/book"
                className="
                  nubi-bouton
                  nubi-bouton-fruste
                  nubi-bouton-ivoire
                  group
                  inline-flex
                  items-center gap-4
                  px-5 py-3
                  text-[11px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                "
              >
                Réserver
                <ArrowUpRight
                  className="
                    h-3.5 w-3.5
                    transition-transform duration-300
                    group-hover:-translate-y-0.5 group-hover:translate-x-0.5
                  "
                />
              </Link>

            </div>
            )}
          </div>

          {/* =====================================================
              MOBILE
          ===================================================== */}

          <div className="ml-auto flex items-center gap-3 min-[1200px]:hidden">

            {/* RESERVER

                ORDRE DU 2026-11-04 : « remplace reserver a cote du menu
                hamburger par un svg ». Le mot cède la place à `CalendarPlus`,
                le glyphe déjà employé plus bas pour la même porte (1197) —
                c'est donc le même signe, pas un neuvième. Le libellé ne
                disparaît pas pour autant : il passe en `aria-label`, parce
                qu'une plaque muette ne nomme plus sa porte d'elle-même, et la
                loi du 2026-10 (« un CTA nomme sa porte ») se tient par là.
                La plaque garde `nubi-bouton`, donc sa couleur et son rôle de
                geste principal ; elle prend la geometrie exacte du hamburger
                (`p-2.5` + glyphe de 20) pour que les deux carrés du bord droit
                aient le même côté, 40 px. */}

            {reservationPossible && (
            <Link
              href="/book"
              aria-label="Réserver une table"
              className={`
                nubi-bouton
                ${surAccueil ? "hidden" : "inline-flex"}
                items-center
                justify-center
                p-2.5
              `}
            >
              <CalendarPlus className="h-5 w-5" />
            </Link>
            )}

            {/* MENU */}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
              className={`
                nubi-bouton
                nubi-bouton-fruste
                inline-flex
                items-center
                justify-center
                p-2.5
                ${surAccueil ? "nubi-bouton-ivoire" : ""}
              `}
            >
              {open ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

          </div>
        </div>

        {/* =========================================================
            MOBILE MENU
        ========================================================= */}

        {/* LOI DU 2026-10-21 — le menu s'ouvre DEPUIS LA DROITE, comme un
            tiroir : il glisse le long du bord droit de l'écran, de la
            première à la dernière ligne, au lieu d'éclore en carte sous le
            bouton. C'est le geste habituel, et il change deux choses : le
            pouce n'a plus à rejoindre une carte flottante, et la page reste
            visible à gauche pendant que le panneau arrive.

            Le panneau est `fixed`, plein hauteur, et se décale de 88 px en
            haut pour ne jamais manger le header ; sa largeur se borne à
            `min(360px, 88vw)` pour qu'un bord de page reste touchable. Une
            toile cliquable le précède : qui veut sortir du menu n'a plus à
            viser la croix. Les deux portent `min-[1200px]:hidden`, seuil du
            menu de barre. */}
        {open && (
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
            className="nubi-tiroir-fond fixed inset-0 z-[60] min-[1200px]:hidden"
          />
        )}

        {open && (
          <div
            className={`
              nubi-tiroir
              fixed inset-y-0 right-0 z-[62]
              flex w-[min(360px,88vw)] flex-col
              border-l border-ivoire/10
              bg-chrome ${bandeDeSoiree ? "pt-[120px]" : "pt-[88px]"} pb-10
              shadow-[-30px_0_70px_-26px_rgb(10_10_11/0.42)]
              min-[1200px]:hidden
            `}
          >
            {/* LA CROIX RESTE DANS LE TIROIR — ordre du 2026-10-28. Le bandeau
                portait lui aussi une croix (`open ? <X/> : <Menu/>`), mais le
                panneau est `fixed inset-y-0` et passe au-dessus du header
                (`z-[62]` contre `z-50`) : dès l'ouverture, sa propre surface
                peignait les 88 px du haut et cachait la croix. Le geste de
                sortie n'avait plus de cible visible. La croix se pose donc
                DANS le panneau, à la place exacte du bouton qu'on vient de
                toucher : `right-5` (les 20 px de garde du bandeau à cette
                largeur) et `top-6` — un bouton de 40 px centré dans 88 px
                tombe à 24 px du bord. Quand la barre rose tient les 32 px du
                sommet, la surface à dégager fait 120 px et la croix descend à
                `top-10`. Elle est enfant direct du `fixed`, hors
                de la zone qui défile, donc elle ne quitte jamais son coin. */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
              className={`
                nubi-bouton
                nubi-bouton-fruste
                absolute right-5 z-10
                ${bandeDeSoiree ? "top-10" : "top-6"}
                inline-flex items-center justify-center
                p-2.5
              `}
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex-1 overflow-y-auto overscroll-contain p-3">

              {/* MENU LABEL */}

              <div className="px-4 pb-4 pt-3">

                <span className="text-[10px] uppercase tracking-[0.35em] text-metal">
                  Navigation
                </span>

              </div>

              {/* ACCUEIL */}

              <Link
                href="/"
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-4
                  px-4 py-4
                  text-[13px]
                  uppercase
                  tracking-[0.15em]
                  transition-all duration-300
                  ${
                    pathname === "/"
                      ? "text-or"
                      : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                  }
                `}
              >
                <HomeIcon className="h-4 w-4" />

                Accueil
              </Link>

              {/* EXPERIENCE */}

              <div className="my-1 border-y border-ivoire/[0.07]">

                <button
                  type="button"
                  onClick={() => setMobileExpOpen(!mobileExpOpen)}
                  className="
                    flex w-full
                    items-center justify-between
                    px-4 py-4
                    text-[13px]
                    uppercase
                    tracking-[0.15em]
                    text-ivoire/70
                    transition-colors
                    hover:text-ivoire
                  "
                >
                  <span className="flex items-center gap-4">
                    L&apos;Expérience
                  </span>

                  <ChevronDown
                    className={`
                      h-4 w-4
                      transition-transform duration-300
                      ${
                        mobileExpOpen
                          ? "rotate-180 text-or"
                          : ""
                      }
                    `}
                  />

                </button>

                {mobileExpOpen && (
                  <div className="bg-ivoire/[0.04] px-2 py-2">

                    {experienceLinks.map(
                      ({ name, href, icon: Icon }) => {

                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={`
                              flex items-center gap-3
                              px-3 py-3
                              text-[12px]
                              uppercase
                              tracking-[0.1em]
                              transition-all duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:text-ivoire"
                              }
                            `}
                          >
                            <Icon className="h-4 w-4" />

                            {name}
                          </Link>
                        );
                      }
                    )}

                  </div>
                )}

              </div>

              {/* AUTRES LIENS */}

              {autresLiens.map(
                ({ name, href, icon: Icon }) => {

                  const active = pathname === href;

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`
                        flex items-center gap-4
                        px-4 py-4
                        text-[13px]
                        uppercase
                        tracking-[0.15em]
                        transition-all duration-300
                        ${
                          active
                            ? "text-or"
                            : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                        }
                      `}
                    >
                      <Icon className="h-4 w-4" />

                      {name}
                    </Link>
                  );
                }
              )}

              {/* RESERVATION */}

              {reservationPossible && (
              <Link
                href="/book"
                onClick={() => setOpen(false)}
                className="
                  nubi-bouton
                  mt-2
                  flex items-center justify-between
                  px-4 py-4
                  text-[12px]
                  font-semibold
                  uppercase
                  tracking-[0.16em]
                "
              >
                <span className="flex items-center gap-3">

                  <CalendarPlus className="h-4 w-4" />

                  Réserver une table

                </span>

                <ArrowRight className="h-4 w-4" />

              </Link>
              )}

            </div>
          </div>
        )}
      </header>
    </>
  );
}

/* =========================================================
   FOOTER
========================================================= */

export function Footer() {
  const pathname = usePathname();

  /* ORDRE DU 2026-10-30 — « retire le footer de la page de restaurant gastronomique » */
  if (pathname === "/restaurant" || pathname.startsWith("/restaurant/")) {
    return null;
  }

  /* ORDRE DU 2026-10-30 — « aère un peu le footer, met ses titres dans une
     couleur genre bleu ou violet, agrandis légèrement la police du footer et
     trouve une couleur de fond qui aille avec le footer ».
     Le fond prend une profondeur nocturne élégante (#0a0d18), avec
     des titres en violet-indigo lumineux (#818cf8), des écritures agrandies
     et aérées, et une respiration généreuse. */
  const reservationPossible = reservationOuverte(pathname);

  /* ORDRE DU 2026-10-30 — « le footer revois le fond pour qu'il s'adapte à la
     page », puis « met le fond de la galerie en blanc ». Le pied suit donc la
     surface qu'il ferme : papier clair et encre sur les routes de jour,
     profondeur nocturne sur la seule route encore noire (`/club`). La galerie
     est passée au blanc le même jour, elle prend donc le pied de jour. */
  /* L'accueil repasse au blanc (2026-11-05) : son pied prend le jour. */
  const nuit =
    pathname === "/club" ||
    pathname.startsWith("/club/");

  const surface = nuit
    ? "bg-[#0a0d18] text-white/80 border-white/[0.08]"
    : "bg-white text-encre/75 border-encre/10";
  const filet = nuit ? "border-white/[0.08]" : "border-encre/10";
  /* ORDRE DU 2026-10-30 — « les titres du footer mets-les en couleur de la
     page si possible ». Le titre ne porte plus une teinte fixe : il prend la
     classe `nubi-pied-titre`, et `globals.css` la colore selon la portée du
     `<main>` que le pied ferme (or du dehors, vin de la table, néon de la
     boîte, ciel de l'agenda, encre partout ailleurs). Le pied n'étant pas
     dans le `<main>`, la règle passe par `body:has(main.nubi-…)`, comme la
     jauge de lecture. */
  const titre = "nubi-pied-titre";
  const corps = nuit ? "text-white/75" : "text-encre/70";
  const fort = nuit ? "text-white/95" : "text-encre";
  const faible = nuit ? "text-white/30" : "text-encre/30";
  const muet = nuit ? "text-white/60" : "text-encre/55";
  const survol = nuit ? "hover:text-white" : "hover:text-encre";

  return (
    <footer
      className={`
        relative overflow-hidden
        ${surface}
        ${nuit ? "border-t" : ""}
        px-6 pb-14
        md:px-12 md:pb-18
        ${nuit ? "pt-16 md:pt-24 lg:pt-28" : ""}
      `}
    >
      {/* 2026-11-05 — « la transition n'est pas top ». Le pied de jour prend
          le blanc de la page : plus de bande grise ni de bord pleine largeur,
          un seul filet à la largeur du contenu, comme entre deux sections. */}
      <div className={`relative mx-auto max-w-[1400px] ${nuit ? "" : `border-t ${filet} pt-16 md:pt-20`}`}>

        {/* =====================================================
            TOP
        ===================================================== */}

        <div
          className={`
            grid gap-12
            border-b ${filet}
            pb-14
            text-center
            sm:grid-cols-2 sm:text-left
            lg:grid-cols-[1.5fr_0.9fr_0.9fr] lg:gap-20 lg:pb-16
          `}
        >

          {/* ===================================================
              BRAND
          =================================================== */}

          <div className="flex h-full flex-col items-center sm:col-span-2 sm:items-start lg:col-span-1">
            <Link
              href="/"
              className="
                inline-block
                transition-opacity
                hover:opacity-80
              "
            >
              {nuit ? (
                <img
                  src="/logo.svg"
                  alt="NUBI"
                  className="h-14 w-auto object-contain brightness-0 invert md:h-22"
                />
              ) : (
                /* Logo teinté en marron par masque : l'image reste le SVG
                   d'origine, seule la couleur change. */
                <span
                  role="img"
                  aria-label="NUBI"
                  className="block aspect-[336/146] h-14 bg-[#6b3f27] md:h-22"
                  style={{
                    WebkitMask: "url(/logo.svg) center / contain no-repeat",
                    mask: "url(/logo.svg) center / contain no-repeat",
                  }}
                />
              )}
            </Link>

            <div
              className={`
                mt-6
                flex items-center justify-center gap-3
                text-[12.5px]
                font-medium
                uppercase
                tracking-[0.16em]
                ${corps}
                sm:mt-auto sm:justify-start sm:pt-8
                md:text-[13.5px]
              `}
            >
              <MapPin className={`h-4 w-4 ${titre}`} />
              Route des Pêches · Cotonou, Bénin
            </div>
          </div>

          {/* ===================================================
              HORAIRES
          =================================================== */}

          <div>
            <h2
              className={`
                text-[12px]
                font-semibold
                uppercase
                tracking-[0.28em]
                ${titre}
                md:text-[13px]
              `}
            >
              Horaires
            </h2>

            <div
              className={`
                mt-5
                flex flex-col gap-3.5
                text-[13.5px]
                leading-6
                tracking-[0.02em]
                ${corps}
                md:text-[14.5px]
              `}
            >
              {HOURS.map((slot) => (
                <span key={slot.days} className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
                  <span>{slot.days}</span>
                  <span className={faible}>·</span>
                  <span className={`tabular-nums ${fort}`}>{slot.time}</span>
                </span>
              ))}
            </div>
          </div>

          {/* ===================================================
              CONTACT
          =================================================== */}

          <div>
            <h2
              className={`
                text-[12px]
                font-semibold
                uppercase
                tracking-[0.28em]
                ${titre}
                md:text-[13px]
              `}
            >
              Nous trouver
            </h2>

            <div
              className={`
                mt-5
                flex flex-col gap-3.5
                text-[13.5px]
                leading-6
                tracking-[0.02em]
                ${corps}
                md:text-[14.5px]
              `}
            >
              <a
                href="tel:+2290167210332"
                className={`transition-colors ${survol}`}
              >
                +229 01 67 21 03 32
              </a>

              <Link
                href="/contact"
                className={`transition-colors ${survol}`}
              >
                Nous contacter
              </Link>

              <a
                href="https://maps.app.goo.gl/nJ54KJcjX5c4ETrYA"
                target="_blank"
                rel="noopener noreferrer"
                className={`
                  flex items-center justify-center gap-2
                  transition-colors ${survol}
                  sm:justify-start
                `}
              >
                <MapPin className={`h-4 w-4 shrink-0 ${titre}`} />
                Itinéraire
              </a>

              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram NUBI"
                className={`
                  mt-1
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  transition-colors ${survol}
                  sm:justify-start
                `}
              >
                <Instagram className={`h-4 w-4 ${titre}`} />
                Instagram
              </a>
            </div>
          </div>

        </div>

        {/* =====================================================
            BOTTOM
        ===================================================== */}

        <div
          className={`
            flex flex-col items-center gap-4 text-center
            pt-8 sm:pt-10
            text-[11.5px]
            uppercase
            tracking-[0.14em]
            ${muet}
            sm:flex-row
            sm:items-center
            sm:justify-start
            sm:gap-10
            lg:justify-between
            md:text-[12.5px]
          `}
        >
          <div className="flex flex-col items-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3.5">
            <span className="text-balance">
              © 2026 <span className={`font-revolve ${fort}`}>NUBI</span> Bar & Restaurant. Tous droits réservés.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pr-0 text-[12px] md:pr-16 md:text-[13px]">
            <Link
              href="/contact"
              className={`transition-colors ${survol}`}
            >
              Contact
            </Link>

            {reservationPossible && (
            <Link
              href="/book"
              className={`
                flex items-center gap-2
                ${titre}
                transition-colors ${survol}
              `}
            >
              Réserver
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
}

/* =========================================================
   LE CHROME DES PAGES PUBLIQUES
   Loi du 2026-10-26 — l'accueil porte le sien
========================================================= */

/* La page d'accueil réécrite ce jour compose SON bandeau et SON pied dans son
   propre fichier : la direction « orchidée / verre clair » y est écrite de
   bout en bout, et un second liseré de chrome global par-dessus ferait deux
   bandeaux fixes l'un sur l'autre.

   Le chrome global reste donc posé sur les dix autres routes, classe par
   classe, sans une ligne de changement. `children` traverse la frontière
   client en payload RSC : les pages restent serveurs, leurs `metadata`
   aussi. */
export function Chrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/") return <>{children}</>;

  return (
    <>
      <Header />
      {/* `flex-1` reprend le rôle qu'avait la même classe dans le gabarit :
          sans elle, la page ne pousse plus le pied au bas de l'écran et les
          routes courtes découvrent le fond du `body`. */}
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
