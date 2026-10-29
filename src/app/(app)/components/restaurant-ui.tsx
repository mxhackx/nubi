"use client";

import Link from "next/link";
import {
  ArrowRight,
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
  Sparkles,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { porteeChrome, porteeSurFronton, reservationOuverte } from "@/lib/nubi/chrome";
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
    name: "Restaurant Gastronomique",
    href: "/restaurant",
    icon: Utensils,
  },
];

/* LOI DU 2026-10-20 ter — le bandeau ne montre plus que la visite. Trois
   groupes, une seule liste :

   · `navBarre` : ce que la barre du haut porte elle-même, dans l'ordre du
     passage — l'entrée, la carte, l'agenda, le regard ;
   · `navPrivatisation` : privatiser, c'est réserver un lieu entier. La porte
     se range donc avec celle de la table, dans le groupe d'action, et non
     plus au milieu des pages qu'on lit ;
   · `navFormalites` : écrire et savoir qui nous sommes. Les deux se replient
     sous le déroulant, à leur pied, derrière un filet — elles sont lues une
     fois, pas huit par visite, et le pied les porte déjà deux fois.

   Huit écritures dans la barre, c'était cinq de trop pour une page qui s'lit
   en trois secondes. Le tiroir mobile, lui, continue de tout montrer. */

/* La galerie est la seule entrée que le bandeau porte en barre ET que le
   déroulant « L'expérience » reprend en son second étage (ordre du
   2026-10-22). Elle est donc nommée une fois, et les deux appels la prennent
   par référence : deux objets littéraux séparés seraient deux écritures à
   faire concorder à la main.

   La galerie n'est pas un quatrième univers : c'est le regard que l'on porte
   sur les trois. */
const navGalerie: NavLink = {
  name: "Galerie",
  href: "/galerie",
  icon: Camera,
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
  {
    name: "À la une",
    href: "/blog",
    icon: BookOpen,
  },
  navGalerie,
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
          bg-or
          transition-all duration-300
          ${active ? "w-full" : "w-0 group-hover:w-full"}
        `}
      />
    </Link>
  );
}

const navPrivatisation: NavLink = {
  name: "Privatisation",
  href: "/privatisation",
  icon: Sparkles,
};

const navFormalites: NavLink[] = [
  {
    name: "Contact",
    href: "/contact",
    icon: Mail,
  },
  {
    name: "À propos de nous",
    href: "/about",
    icon: MapPin,
  },
];

/* L'étage « Le lieu » du déroulant, à la place des formalités. Ordre du
   2026-10-22 : « dans L'expérience, à la place de Contact, mets Galerie ».
   Contact n'est pas retiré du chrome — le tiroir mobile le parcourt encore
   (`mainNavLinks`), le pied le porte, et `/contact` reste sa page. C'est le
   panneau qui change d'étage : il montre ce qu'on regarde (la galerie) avant
   ce qu'on écrit. */
const navLieu: NavLink[] = [navGalerie, navFormalites[1]];

/* La liste complète, dans l'ordre de visite : le tiroir mobile et toute
   reprise future la parcourent entière. */
const mainNavLinks: NavLink[] = [
  ...navBarre,
  navPrivatisation,
  ...navFormalites,
];


/* =========================================================
   NUBI — DIRECTION ARTISTIQUE
========================================================= */

const charcoal = "#0A0A0B";
const charcoalDeep = "#050505";
const ivory = "#EEF3F7";
const ivoryMuted = "#D2D9DC";
const botanical = "#130932";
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
  const autresLiens = mainNavLinks
    .slice(1)
    .filter(
      (lien) => reservationPossible || lien.href !== navPrivatisation.href
    );
  const dropdownRef = useRef<HTMLDivElement>(null);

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
  const isExperienceActive = [...experienceLinks, ...navLieu].some(
    (link) => link.href === pathname
  );

  return (
    <>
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
      {porteeSurFronton(pathname) === null && (
        <div className="h-[88px]" aria-hidden="true" />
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
      <header
        className={`
          ${portee}
          absolute inset-x-0 top-0 z-50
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
                  L'Expérience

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
                      bg-or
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
                      mt-4
                      w-[290px]
                      -translate-x-1/2
                      overflow-hidden
                      border
                      border-ivoire/10
                      bg-chrome
                      p-2
                      shadow-[0_25px_60px_-24px_rgb(10_10_11/0.28)]
                    "
                  >

                    {/* SMALL LABEL */}

                    <div className="px-4 pb-3 pt-3">

                      <span className="text-[10px] uppercase tracking-[0.3em] text-metal">
                        Les univers <span className="font-revolve">NUBI</span>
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
                              flex items-center gap-4
                              px-4 py-4
                              text-[12px]
                              uppercase
                              tracking-[0.12em]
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

                    {/* =================================================
                        LE LIEU — second étage du déroulant

                        Le panneau n'est plus seulement la liste des trois
                        univers : il devient le pli des portes secondaires. Le
                        filet et l'étiquette disent que l'on change d'étage, pas
                        que l'on a fini de lire.
                    ================================================= */}

                    <div className="mt-2 h-px bg-ivoire/[0.07]" />

                    <div className="px-4 pb-2 pt-3">

                      <span className="text-[10px] uppercase tracking-[0.3em] text-metal">
                        Le lieu
                      </span>

                    </div>

                    {navLieu.map(
                      ({ name, href, icon: Icon }) => {
                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setDropdownOpen(false)}
                            className={`
                              flex items-center gap-4
                              px-4 py-3
                              text-[12px]
                              uppercase
                              tracking-[0.12em]
                              transition-colors duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:text-ivoire"
                              }
                            `}
                          >
                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire/45"
                                }
                              `}
                            />

                            <span>{name}</span>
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
                  groupe d'action, Contact et À propos se replient sous le
                  déroulant.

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

              {/* PRIVATISATION */}

              <Link
                href={navPrivatisation.href}
                aria-current={
                  pathname === navPrivatisation.href ? "page" : undefined
                }
                className="
                  nubi-bouton
                  inline-flex
                  items-center
                  px-5 py-3
                  text-[11px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                "
              >
                {navPrivatisation.name}
              </Link>

              {/* RESERVER */}

              <Link
                href="/book"
                className="
                  nubi-bouton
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

                <ArrowRight
                  className="
                    h-3.5 w-3.5
                    transition-transform duration-300
                    group-hover:translate-x-1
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

            {/* RESERVER */}

            {reservationPossible && (
            <Link
              href="/book"
              className="
                nubi-bouton
                inline-flex
                items-center
                px-4 py-2.5
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.14em]
              "
            >
              Réserver
            </Link>
            )}

            {/* MENU */}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
              className="
                nubi-bouton
                nubi-bouton-fruste
                inline-flex
                items-center
                justify-center
                p-2.5
              "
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
            className="
              nubi-tiroir
              fixed inset-y-0 right-0 z-[62]
              flex w-[min(360px,88vw)] flex-col
              border-l border-ivoire/10
              bg-chrome pt-[88px] pb-10
              shadow-[-30px_0_70px_-26px_rgb(10_10_11/0.42)]
              min-[1200px]:hidden
            "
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
                tombe à 24 px du bord. Elle est enfant direct du `fixed`, hors
                de la zone qui défile, donc elle ne quitte jamais son coin. */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
              className="
                nubi-bouton
                nubi-bouton-fruste
                absolute right-5 top-6 z-10
                inline-flex items-center justify-center
                p-2.5
              "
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
                    L'Expérience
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
  /* 12ᵉ ORDRE, LE 2026-10-29 (soir) — « le footer ne le met pas en noir. tu
     dois trouver une manière de faire en sorte qu'il soit cohérent avec le
     reste de la page. »

     LE PIED REPREND LA SURFACE DE SA PAGE. Le socle d'encre du 11ᵉ ordre
     (daté du même jour) est abrogé : sur onze routes de jour il coupait la
     page par une plaque noire, et l'arête nette se lisait comme un second
     site posé dessous. Il porte donc de nouveau les classes de portée de la
     page qu'il ferme — les mêmes que le bandeau, lues dans `chrome.ts` — et
     la séparation revient au filet du haut, à la valeur de la page.

     Deux conséquences, tenues ici :
     · les écritures de repos ne peuvent plus être `text-ivoire` en dur. Sur
       une racine claire, ce jeton est dans la liste de nuit de `globals.css`
       et redéclare le scope sombre sur l'élément — la page entière
       s'éteindrait. Elles prennent donc `text-encre/70` le jour et
       `text-ivoire/70` la nuit, par la variable `corps` ;
     · le pied garde sa grille (`md:px-10`, loi du 2026-10-21) et ses
       hauteurs (6ᵉ, 7ᵉ, 8ᵉ, 10ᵉ ordres) : seul le papier change, aucune
       mesure ne bouge.

     Il reste ACHROMATIQUE dans ses accents — métal aux étiquettes, l'argent
     à la porte — parce qu'un pied parle la plaque de la maison, pas la
     couleur d'une pièce ; mais cette plaque est maintenant lue SUR le papier
     de la page, comme le reste. */
  const pathname = usePathname();
  const portee = porteeChrome(pathname);
  /* Le jour s'écrit `text-encre`, la nuit `text-ivoire` : c'est ce que dit
     la table de `chrome.ts`, et c'est le seul discriminant dont le pied ait
     besoin. */
  const nuit = !portee.includes("text-encre");
  const corps = nuit ? "text-ivoire/70" : "text-encre/70";
  const filet = nuit ? "border-ivoire/10" : "border-encre/12";
  const separateur = nuit ? "text-ivoire/40" : "text-encre/40";
  const survol = nuit ? "hover:text-ivoire" : "hover:text-encre";
  /* La porte de réservation du pied suit la même règle que le bandeau : la
     table `ROUTES_SANS_RESERVATION` de `chrome.ts`, vide depuis l'ordre du
     2026-10-29 au soir (« le header du resto est différent des autres,
     change »). Le pied de `/restaurant` rend donc sa porte comme les autres. */
  const reservationPossible = reservationOuverte(pathname);

  return (
    <footer
      className={`
        ${portee}
        relative
        overflow-hidden
        border-t ${filet}
        px-6 pt-14 pb-11
        md:px-10 md:pt-20
      `}
    >

      {/* L'ÉCHELLE DES ORDRES DE COMPACITÉ, GARDÉE EN MÉMOIRE (2026-10-21 et
          22-10). Mesure d'avant le 2ᵉ ordre : 905 px de haut à 1 440 et
          1 729 px à 390. Ce qui fut rogné, et lui seul — aucune écriture,
          aucun lien retirés : 48 → 20 px de padding de pied, 40 → 24 autour
          de la grille et sous elle, 20 → 12 sous la marque ; 12 → 6 entre
          deux lignes d'heure, les heures ramenées de deux lignes à UNE
          (« Mardi — Jeudi 18:00 – 01:00 » tenait 8 rangs, il en tient 4) ;
          16 → 12 sous la ligne de pied. Les 6ᵉ et 8ᵉ ordres (22-10) ont
          réglé le bas à `pb-11` — 44 px, tenu ici — et le 10ᵉ (28-10) a
          centré le bloc dans sa hauteur, ce que le passage au socle rend
          sans objet : l'encre n'a plus de milieu à équilibrer avec la page.

          LA GARDE LATÉRALE NE SE PRÊTE PAS (2026-10-21, 5ᵉ ordre) : le pied
          reste à `md:px-10` (40 → 1 385) là où l'accueil est à `lg:px-20`
          (80 → 1 345). Le décroché de 40 px à la couture est voulu — le pied
          est un meuble de la maison, pas une bande de la page. Depuis le
          2026-10-29 il en porte aussi la matière.

          PAS DE HALO D'ATMOSPHÈRE (loi du 2026-10-20) : une nappe violette
          floutée ne se peint pas sur la pierre ; la nuit du club a la sienne
          dans son hero, le socle n'en a pas besoin.

          LE PIED EST DIMINUÉ, PAS REDESSINÉ (2026-10-20 bis) : la colonne
          « L'expérience » est retirée — ses six portes sont déjà dans le
          bandeau — et la marque garde `max-w-[1500px]`. */}

      <div className="relative mx-auto max-w-[1500px]">

        {/* =====================================================
            TOP
        ===================================================== */}

        <div
          className={`
            grid gap-10
            border-b ${filet}
            pb-10
            text-center
            sm:grid-cols-2 sm:text-left
            lg:grid-cols-[1.5fr_0.9fr_0.9fr] lg:gap-16
          `}
        >

          {/* ===================================================
              BRAND
          =================================================== */}

          {/* LA COLONNE DE MARQUE SE TEND, ELLE NE SE TASSE PAS (11ᵉ ordre,
              2026-10-29). La marque montait à gauche et l'adresse la suivait
              de 20 px : les deux colonnes de droite, elles, tenaient 151 px,
              et le socle laissait donc un vide de 96 px sous la rue — le
              déséquilibre se voyait d'autant plus que le pied est plus haut.
              Le logo garde le haut, la rue descend au bas de la colonne, sur
              la ligne du dernier horaire : les trois colonnes ferment sur la
              même horizontale, juste au-dessus du filet. */}
          <div className="flex h-full flex-col items-center sm:col-span-2 sm:items-start lg:col-span-1">

            <Link
              href="/"
              className="
                inline-block
                transition-opacity
                hover:opacity-70
              "
            >
              {/* Le mot du pied suit la même source que celui du bandeau :
                  vectorielle, donc nette à la taille où la rend ce cadre.
                  48 px de haut sur le téléphone, 80 au large (rapport 2,3 →
                  110 et 184 px de large). Le pied auparavant le posait à
                  36 px : ce n'était pas une signature, c'était une vignette,
                  et il ne restait rien pour ouvrir la zone. Ordre du
                  2026-10-29. */}
              <img
                src="/logo.svg"
                alt="NUBI"
                className="
                  h-12 w-auto object-contain
                  md:h-20
                  [filter:var(--nubi-marque,none)]
                "
              />
            </Link>

            {/* LOI DU 2026-10-27 — LE PIED NE SE RACONTE PAS DEUX FOIS. Le
                paragraphe « NUBI est un lieu où la gastronomie… » tenait 50 px
                pour dire la phrase du hero, et sa puce « Togbin · Route des
                Pêches » redisait l'adresse déjà écrite dans la colonne de
                droite : trois fois l'adresse dans un pied de 435 px, et « Togbin »
                là où la maison nomme Cotonou depuis la loi du 2026-10-16. La
                marque ne garde donc qu'une ligne : la rue, la ville, le pays —
                le pays que seul le hero portait jusqu'ici. */}
            <div
              className={`
                mt-5
                flex items-center justify-center gap-3
                text-[10px]
                font-medium
                uppercase
                tracking-[0.16em]
                ${corps}
                sm:mt-auto sm:justify-start sm:pt-8
              `}
            >
              <MapPin className="h-4 w-4 text-metal" />

              Route des Pêches · Cotonou, Bénin

            </div>

          </div>

          {/* ===================================================
              HORAIRES — la colonne s'appelle comme ce qu'elle porte.

              Les écritures de repos du pied se disent en ivoire à 70 %, et
              non en encre : le pied porte la surface de la page (loi du
              2026-10-20), donc la même classe doit tenir les deux faces.
              Rendu mesuré — encre à 70 % sur la pierre : 8,6 ; blanc à 70 %
              sur la nuit : 11,3.
          =================================================== */}

          <div>

            <h2
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.32em]
                text-metal
              "
            >
              Horaires
            </h2>

            <div
              className={`
                mt-4
                flex flex-col gap-2
                text-[12px]
                leading-6
                tracking-[0.03em]
                ${corps}
              `}
            >

              {/* Le jour et son heure tiennent une ligne, pas deux : c'est la
                  moitié de la colonne, et rien ne se perd. */}
              {HOURS.map((slot) => (
                <span key={slot.days} className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
                  <span>{slot.days}</span>
                  <span className={separateur}>·</span>
                  <span className="tabular-nums">{slot.time}</span>
                </span>
              ))}

            </div>
          </div>

          {/* ===================================================
              CONTACT
          =================================================== */}

          <div>

            <h2
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.32em]
                text-metal
              "
            >
              Nous trouver
            </h2>

            <div
              className={`
                mt-4
                flex flex-col gap-2
                text-[12px]
                leading-6
                tracking-[0.03em]
                ${corps}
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

              {/* La porte de la carte se nomme : l'adresse est déjà écrite sous
                  le logo, il ne reste qu'à la traverser. Deux lignes devenaient
                  une, et le lien dit ce qu'il ouvre. */}
              <a
                href="https://maps.app.goo.gl/nJ54KJcjX5c4ETrYA"
                target="_blank"
                rel="noopener noreferrer"
                className={`
                  flex items-center justify-center gap-2
                  transition-colors
                  ${survol}
                  sm:justify-start
                `}
              >
                <MapPin className="h-4 w-4 shrink-0 text-metal" />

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
                  transition-colors
                  ${survol}
                  sm:justify-start
                `}
              >
                <Instagram className="h-4 w-4 text-metal" />

                Instagram
              </a>

            </div>
          </div>

        </div>

        {/* =====================================================
            RESERVATION CTA — ÉTAGE ABROGÉ LE 2026-10-27 (« redesign le
            footer »). Mesure d'avant, à 1 440 : le pied comptait 435 px en
            trois étages, et celui-ci en tenait 160 pour un surtitre, un titre
            de trois lignes et une plaque « Réserver une table ». C'était la
            DEUXIÈME plaque de réservation du pied, la troisième de l'écran
            dès que la page ajoute la sienne — l'accueil en rendait quatre
            entre le hero et le bas. Et son titre, « Une table. Une soirée. Un
            souvenir. », redisait mot pour mot l'accroche du hero. L'étage
            tombe ; la porte du pied reste la ligne de pied, en écriture
            d'accent, sans seconde plaque.
        ===================================================== */}

        {/* =====================================================
            BOTTOM — la ligne de pied est à `ivoire/70`, le rôle des
            écritures de repos du chrome. À 30 % elle retombait à 2,16:1 pour
            des lettres de 9 px, loin sous le plancher de la maison (4,5) ; à
            60 % elle tenait sur la nuit (6,43) mais pas sur la terrasse, où
            l'ivoire de la portée est la nuit de mer #0d2530 — 4,31 sur la
            pierre. À 70 % elle rend 8,6 sur le jour ordinaire, 5,96 sur le
            dehors, et reste haute sur les nuits.

            LOI DU 2026-10-27 (« redesign le footer ») — LA LIGNE SE LIT À
            GAUCHE. Elle était justifiée sur deux groupes, et son groupe de
            droite — « Contact · Réserver » — tombait sous le flot WhatsApp,
            posé x 1 337 → 1 393 dans les 88 px qui précèdent le bas de
            l'écran : mesuré à 1 440, le lien « Réserver » tenait x 1 311 →
            1 385 et perdait 48 px de ses 74 sous le bouton, sur les onze
            routes. Le flot est retiré le 2026-10-29 ; la ligne reste rangée
            à gauche — c'est sa composition, et son second groupe suit le
            premier à 40 px. Aucune écriture, aucune couleur, aucune garde
            ajoutée.

            10ᵉ ORDRE, LE 2026-10-28 (« non, centre ça sur la HAUTEUR ») — LE
            PIED SE LIT À PLAT DANS SA PROPRE HAUTEUR. Mesure d'avant, à 1 440
            sur les dix routes du chrome global : 26 px d'air entre le filet du
            haut et la première écriture, 44 px entre la dernière et le bord du
            document. Le bloc de 187 px montait donc contre le liseré et
            respirait en bas : il n'était pas centré, il était collé en haut.
            Les deux chiffres des 6ᵉ et 8ᵉ ordres étaient des paliers successifs
            du même réglage, jamais une symétrie ; ils deviennent 36 px des deux
            côtés (`py-9`), soit l'air total conservé à 2 px près (70 → 72) et
            le pied à 259 px au lieu de 257. La garde latérale `md:px-10` et
            l'alignement des colonnes ne bougent pas.

            11ᵉ ORDRE, LE 2026-10-29 — le socle d'encre change deux choses ici.
            La ligne monte à 10 px (9 px était un timbre sur du blanc, une
            inscription sur du noir), et elle garde son `ivoire/70`, qui vaut
            11,3 sur l'encre. La porte « Réserver » ne peut plus écrire en
            `or` : sur cette surface le rôle rend le bleu du jour à 3,06 —
            sous le plancher. Elle prend `lumiere`, l'argent clair, qui est
            la seconde température de la maison depuis le 2026-10-06.
        ===================================================== */}

        <div
          className={`
            flex flex-col items-center gap-3 text-center
            pt-6
            text-[10px]
            uppercase
            tracking-[0.14em]
            ${corps}
            sm:flex-row
            sm:items-center
            sm:justify-start
            sm:gap-10
          `}
        >

          <div className="flex flex-col items-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3.5">
            {/* Le sceau ferme le pied à la taille d'un favicon. À 18 px,
                l'anneau ne se tracerait plus (0,4 px) : le « N » se pose
                seul, ce que la charte autorise explicitement. Il hérite de
                la couleur de la ligne — il ne se teint pas lui-même.

                À 390, il monte d'une ligne (11ᵉ ordre) : la phrase légale
                mesure 321 px à son interligne de 0,14 em, il ne reste que
                295 à côté du sceau, et le groupe se cassait en un « N »
                orphelin au bord suivi de deux lignes centrées. Empilé, il
                se lit comme un cachet — puis la phrase, puis les portes. */}
            <Monogramme anneau={false} className="h-[18px] w-[18px] shrink-0" />

            <span className="text-balance">
              © 2026 <span className="font-revolve">NUBI</span> Bar & Restaurant. Tous droits réservés.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">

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
                text-lumiere
                transition-colors
                ${survol}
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
