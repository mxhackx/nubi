"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, MapPin } from "lucide-react";
import { NUBI_IMAGES, TERRACE_GALLERY } from "@/lib/nubi/images";
import { fetchGallery, type ApiGalleryAlbum } from "@/lib/nubi/api";
import { CONTACT } from "@/lib/nubi/brand";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  SectionHeading,
  UnderlineLink,
} from "@/app/(app)/components/nubi-ui";
import { ServiceDeCarte } from "@/app/(app)/components/lieu-extraits";

/* =========================================================
   LES TERRASSES — REFONTE DU 2026-10-29

   Ordre du jour : « revois totalement le design de la page
   terrasse. sections à retirer : le 01 / Le dehors, 06 / Les
   rendez-vous du dehors. et revois la disposition des sections
   restantes ainsi que les plats et les images. »

   Ce qui part : le manifeste de deux colonnes (« Le soleil, le
   vent, et le temps. ») et la bande des rendez-vous du lieu —
   l'agenda se lit sur `À la une`, et la terrasse n'a pas
   d'événement propre qu'il faille dire deux fois.

   Ce qui reste, recomposé et renuméroté en quatre temps :

     01 · La journée      trois portraits, une légende sous chacun
     02 · Ce qu'on y sert  deux services — la table, puis le bar
     03 · La galerie       une bande de quatre cadres, sur l'or
     04 · Le lieu          l'adresse, seule sur son axe

   puis la planche du soir, qui EST la sortie de page (2026-10-29).

   TOUTES LES BANDES SONT CENTRÉES depuis le 2026-10-29 (« Les 02 / … :
   centre les ») : le chiffre ouvre la bande, le titre, le propos et la
   porte suivent le même axe. La photo de la façade a quitté « Le lieu »,
   le `ReserveBanner` de fin a quitté la page — la planche du soir porte
   désormais le dernier appel.

   TROIS LOIS TENUES D'UN BOUT À L'AUTRE
   · aucune photographie n'est assombrie, lavée ni voilée ;
   · aucune écriture ne se pose sur une image — la légende est
     toujours sous son cadre ;
   · chaque visuel n'apparaît qu'UNE fois sur la page : le fronton,
     les trois temps, le lieu et le soir sont retirés de la mosaïque
     par nom de fichier, pas par rang.
========================================================= */

/* Les trois temps du jour. La photo est en haut de la colonne, l'écriture
   dessous, séparée par un filet — plus de carte de verre, plus d'icône : la
   légende d'une image se lit comme une légende. Le soir prend les verres
   levés de la pergola : c'est la seule image du fonds où l'on voit
   réellement la lumière tomber sur la terrasse.

   Le titre du troisième temps était « Sunset » et sa légende « Golden
   hour » ; la maison parle français depuis le 2026-10-22 — ils deviennent
   « Soir » et « Heure dorée ». Les trois légendes disent alors la même
   chose dans la même langue : la qualité de la lumière. */
const moments = [
  {
    number: "01",
    title: "Matin",
    label: "Lumière douce",
    text: "Un café, l'air du large, la terrasse qui s'éveille.",
    image: NUBI_IMAGES.terrasseCabanesBlanches,
    alt: "Les cabanes blanches de la terrasse, le matin",
  },
  {
    number: "02",
    title: "Après-midi",
    label: "Plein soleil",
    text: "Déjeuner, discuter, laisser le temps ralentir.",
    image: NUBI_IMAGES.terrasseChaisesColoriees,
    alt: "Les chaises colorées du lounge, en plein jour",
  },
  {
    number: "03",
    title: "Soir",
    label: "Heure dorée",
    text: "La lumière descend, les verres arrivent.",
    image: NUBI_IMAGES.tableToastsPergola,
    alt: "Quatre verres levés au-dessus de la table, le soir",
  },
];

/* Les trois plats et les trois verres, choisis PAR IDENTITÉ — le slug de la
   base — et non par rang : un réordonnancement de la carte dans l'admin ne
   change pas la sélection de la page. Un slug absent retombe sur les lignes
   suivantes de sa section, la rangée ne se vide jamais.

   Le troisième plat n'est pas le « Plateau à partager » : sa photographie de
   terrasse porte, dans son coin haut, la nappe violette du salon. Sur une
   page qui ne dit plus que l'or et la mer (loi du 2026-10-22), ce coin se
   voit ; les calamars viennent de la même série de studio que les deux
   autres — même fond noir, même ardoise — et la rangée se lit d'un trait.
   Le plateau garde sa fiche sur `/carte`. */
const PLATS = ["poisson-braise", "neems-poulets", "calamars-ail-persil"];
const COCKTAILS = ["nubi-vibes", "passion-royale", "aperol-spritz"];

/* Les visuels que la page écarte de sa mosaïque : ce qu'elle montre plus
   haut — le fronton, les trois temps, le lieu et le soir —, et la rangée de
   cabanes en plan large, qui est le même sujet que « Matin » photographié
   deux pas plus loin. Un cadre ne se montre pas deux fois sur la même page,
   et un même sujet non plus. Le tri se fait par nom de fichier : un album
   réordonné ne déplace pas ce qui est écrit plus haut. */
const DEJA_MONTRES: readonly string[] = [
  NUBI_IMAGES.terrasseVueJour,
  NUBI_IMAGES.terrasseCabanesBlanches,
  NUBI_IMAGES.terrasseCabanesAlignees,
  NUBI_IMAGES.terrasseChaisesColoriees,
  NUBI_IMAGES.tableToastsPergola,
  NUBI_IMAGES.terrasseFacadeJour,
  NUBI_IMAGES.nuitTerrasseTables,
];

/* Quatre cadres, une seule rangée. La galerie est la respiration de la page,
   pas un album : le reste de l'album se lit sur `/galerie`. */
const GALERIE_CELLULES = 4;

/* Le repli local (mêmes fichiers que le seed de la galerie) garde la bande
   remplie tant que l'API ne répond pas. */
const FALLBACK_GALLERY: string[] = TERRACE_GALLERY.filter(
  (url) => !DEJA_MONTRES.includes(url)
);

function albumUrls(albums: ApiGalleryAlbum[]): string[] {
  const [album] = [...albums].sort(
    (left, right) => left.position - right.position
  );

  if (!album) {
    return [];
  }

  return [...album.images]
    .sort((left, right) => left.position - right.position)
    .map((image) => image.media?.url ?? "")
    .filter((url) => url.length > 0 && !DEJA_MONTRES.includes(url))
    .slice(0, GALERIE_CELLULES);
}

export default function TerrassePage() {
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchGallery("TERRASSE")
      .then((albums) => {
        const urls = albumUrls(albums);

        if (!cancelled && urls.length > 0) {
          setGallery(urls);
        }
      })
      .catch(() => {
        /* FALLBACK_GALLERY prend le relais. */
      })
      .finally(() => {
        if (!cancelled) {
          setIsGalleryLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const images = gallery ?? FALLBACK_GALLERY;

  /* Une image demandée hors de la réponse revient au repli local : la bande
     ne se vide jamais, même si l'album de la base est court. */
  const photo = (index: number) =>
    images[index] || FALLBACK_GALLERY[index % FALLBACK_GALLERY.length];

  return (
    <main className="nubi-jour nubi-terrasse bg-blanc text-encre">
      {/* =========================================================
          HERO
      ========================================================= */}

      <PageHero
        image={NUBI_IMAGES.terrasseVueJour}
        alt="Les terrasses du NUBI vues de jour, tables à l'ombre et ciel ouvert"
        eyebrow="Cotonou · Terrasse"
        title="Dehors."
        accent="Au soleil."
        lead="Une terrasse ouverte sur la lumière et l'air marin."
        cta="Voir la carte"
        ctaHref="/carte"
        tone="lumiere"
        footer={
          <>
            <span>
              {CONTACT.address.street} · {CONTACT.address.city}
            </span>

            <span className="hidden items-center gap-3 md:flex">
              Découvrir
              <ArrowDown className="h-3 w-3" />
            </span>
          </>
        }
      />

      {/* =========================================================
          01 — LA JOURNÉE (les trois temps, en colonnes)
      ========================================================= */}

      {/* ORDRE DU 2026-10-29 — « Les 02 / … : centre les. » Le chiffre ouvre
          chaque bande et les bandes sont les mêmes : elles se lisent donc
          toutes sur le même axe. La 01 était restée en titre à gauche et
          propos à droite ; elle prend la colonne centrée, comme ses trois
          suivantes, et la page n'a plus qu'une écriture de bande. */}
      <section id="heures" className="py-20 md:py-28">
        <div className="nubi-shell">
          <SectionHeading
            eyebrow="01 / La journée"
            title="Le même lieu,"
            accent="trois lumières."
            tone="or"
            align="center"
          />

          <p className="mx-auto mt-7 max-w-lg text-center text-base leading-8 text-noir/70">
            On y prend un café quand l&apos;air est encore frais, on y déjeune
            à l&apos;ombre des cabanes, on y reste quand le soir tombe.
          </p>

          <div className="mt-14 grid gap-x-8 gap-y-14 md:mt-16 md:grid-cols-3">
            {moments.map((moment) => (
              <article key={moment.number} className="group">
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image
                    src={moment.image}
                    alt={moment.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="nubi-photo"
                  />
                </div>

                <div className="mt-6 border-t border-ivoire/10 pt-5 text-center">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-metal">
                    {moment.number} · {moment.label}
                  </p>

                  <h3 className="mt-2 font-revolve text-[2.1rem] leading-[0.9] tracking-[-0.02em] text-ivoire">
                    {moment.title}
                  </h3>

                  <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-ivoire/70">
                    {moment.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          02 — CE QU'ON Y SERT (deux services : la table, puis le bar)

          La bande du bar est une NUIT DE MER pleine largeur, et ce n'est pas
          un ornement : les visuels des cocktails sont photographiés sur fond
          noir. Posés sur le blanc, ils faisaient trois rectangles noirs au
          milieu d'une page de jour ; posés sur la nuit de mer, le noir de la
          prise se confond avec le fond et les verres flottent. La table, elle,
          reste sur le blanc — les assiettes sont éclairées, elles.

          `ServiceDeCarte` lit `/api/menu` : aucune ligne de carte n'est écrite
          ici, et aucun prix ne s'affiche (la carte se remet en salle).
      ========================================================= */}

      <section id="carte" className="relative border-t border-ivoire/10">
        <div className="nubi-shell py-20 md:py-28">
          <div className="text-center">
            <Eyebrow tone="or" className="justify-center">
              02 / Ce qu&apos;on y sert
            </Eyebrow>

            <Display className="mt-6 text-[clamp(2.1rem,4.6vw,4.1rem)] text-noir">
              La table,
              <br />
              <span className="text-or">puis le bar.</span>
            </Display>

            <p className="mx-auto mt-7 max-w-lg text-base leading-8 text-noir/70">
              Ce qui sort de la cuisine se pose au centre de la table&nbsp;;
              ce que le bar mixe arrive quand le soleil descend sur
              l&apos;eau.
            </p>
          </div>

          <div className="mt-16 text-center">
            <Display
              as="h3"
              className="text-[clamp(1.7rem,3vw,2.5rem)] text-noir"
            >
              La table.
            </Display>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-noir/70">
              Trois assiettes à poser au milieu, du braisé aux fruits de mer.
            </p>
          </div>

          <div className="mt-10">
            {/* `cadrage="bas"` : les assiettes sont photographiées en bas du
                cadre 9/16, sur un fond noir. Ancrer le cadre en bas montre
                l'assiette entière et ne garde que le haut du noir. */}
            <ServiceDeCarte
              section="la-table"
              choix={PLATS}
              cadrage="bas"
            />
          </div>
        </div>

        <div className="nubi-nuit border-y border-ivoire/10 bg-nuit py-16 md:py-24">
          <div className="nubi-shell">
            <div className="text-center">
              <Display as="h3" className="text-[clamp(1.7rem,3vw,2.5rem)]">
                Le bar.
              </Display>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-ivoire/70">
                Trois verres pour le coucher du soleil, dont la signature de
                la maison.
              </p>
            </div>

            <div className="mt-10">
              <ServiceDeCarte section="cocktails" choix={COCKTAILS} />
            </div>
          </div>
        </div>

        {/* UNE SEULE PORTE ICI, ET C'EST CELLE DU LIEU : la carte entière.
            La réservation est déjà au chrome — plaque « Réserver » du
            bandeau, sur toutes les routes —, et la redire ici donnait deux
            plaques identiques côte à côte (le jour, la glace frugale se
            remplit comme la pleine). La loi du 2026-10-17 tient : « le
            chrome porte la réservation, le corps de la page porte le lieu ».
            La porte de sortie de page, plus bas, mène au restaurant. */}
        <div className="nubi-shell flex justify-center pb-20 pt-14 md:pb-28 md:pt-16">
          <Cta href="/carte">Toute la carte</Cta>
        </div>
      </section>

      {/* =========================================================
          03 — LA GALERIE (une bande de quatre cadres, sur l'or)

          ORDRE DU 2026-10-29 — « Toute la galerie centre et met un fond
          jaune dorée. » La bande prend l'or du dehors (`bg-dore`, #c9a349,
          le même métal que l'accent de la page) sur toute sa largeur, et
          tout ce qu'elle écrit se cale au centre.

          L'ÉCRITURE, ELLE, N'A PLUS DEUX COULEURS : sur #c9a349, l'encre de
          mer tient 6,7:1 et c'est la seule qui passe — l'or profond de
          l'accent n'y monte qu'à 2,1, l'argent à 3,2, le blanc à 2,4. Le
          titre s'écrit donc entier en encre, ses deux versants compris
          (loi du 2026-10-22, tenue autrement : pas de seconde ligne qui
          s'efface). Le propos descend à `/80`, mesuré 4,7:1.
      ========================================================= */}

      <section id="galerie" className="bg-dore py-20 md:py-28">
        <div className="nubi-shell text-center">
          {/* Pas de `SectionHeading` ici : sa primitive peint l'accent d'une
              seconde couleur, et sur l'or aucune ne se lit. Le titrage est
              donc écrit à la main, dans une seule encre. */}
          <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-encre">
            03 / La galerie
          </p>

          <h2 className="mt-6 font-revolve text-[clamp(2.1rem,4.6vw,4.1rem)] leading-[0.86] tracking-[-0.02em] text-encre">
            Les tables,
            <br />
            la lumière.
          </h2>

          <p className="mx-auto mt-7 max-w-md text-base leading-8 text-encre/80">
            Les mêmes tables, la même lumière, selon l&apos;heure où
            l&apos;on s&apos;assoit.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-3 px-6 md:mt-16 md:grid-cols-4 md:gap-4 md:px-10 lg:px-20">
          {isGalleryLoading
            ? Array.from({ length: GALERIE_CELLULES }).map((_, index) => (
                <div
                  key={`skeleton-${index}`}
                  className="aspect-[3/4] animate-pulse bg-encre/10"
                />
              ))
            : Array.from({ length: GALERIE_CELLULES }).map((_, index) => (
                <div
                  key={photo(index)}
                  className="group relative aspect-[3/4] overflow-hidden"
                >
                  <Image
                    src={photo(index)}
                    alt={`La terrasse, image ${index + 1}`}
                    fill
                    /* Une seule hint pour les quatre cadres : elle dit le
                       plus large (360 px à 1 440), le navigateur choisit la
                       variante au plus proche. */
                    sizes="(min-width: 768px) 26vw, 52vw"
                    className="nubi-photo"
                  />
                </div>
              ))}
        </div>

        {/* La porte de l'album, centrée sous la bande et écrite à l'encre :
            sur l'or, le sous-titre de `UnderlineLink` (ivoire de nuit) ne se
            lit pas — la sortie est donc un lien nu, filet d'encre. */}
        <div className="mt-12 flex justify-center">
          <Link
            href="/galerie"
            className="group inline-flex items-center gap-4 border-b border-encre/40 pb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-encre transition-colors duration-500 hover:border-encre"
          >
            Toute la galerie
            <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </section>

      {/* =========================================================
          04 — LE LIEU (l'adresse, seule sur son axe)

          ORDRE DU 2026-10-29 — « la photo en bas de la section "Le lieu"
          retire ». La façade part : la terrasse est déjà montrée quatre fois
          au-dessus (les trois temps, puis la bande dorée), et la cinquième
          ne disait rien de plus. La bande devient donc une adresse — un
          chiffre, un titre, trois lignes et la porte de l'itinéraire,
          centrés, sans colonne ni cadre.
      ========================================================= */}

      <section
        id="lieu"
        className="relative border-t border-ivoire/10 py-20 md:py-28"
      >
        <div className="nubi-shell flex flex-col items-center text-center">
          <Eyebrow tone="or" className="justify-center">
            04 / Le lieu
          </Eyebrow>

          <Display className="mt-6 text-[clamp(2.1rem,4.6vw,4.1rem)] text-noir">
            Vingt minutes
            <br />
            <span className="text-or">hors de la ville.</span>
          </Display>

          <p className="mx-auto mt-7 max-w-lg text-base leading-8 text-noir/70">
            La terrasse est la première chose que l&apos;on voit en arrivant :
            une ligne de tables face à l&apos;eau, à Togbin, sur la Route des
            Pêches.
          </p>

          <div className="mt-12 flex flex-col items-center border-t border-ivoire/10 pt-8">
            <span className="flex h-12 w-12 items-center justify-center border border-metal/60">
              <MapPin className="h-5 w-5 text-metal" strokeWidth={1} />
            </span>

            <p className="mt-5 text-[10px] uppercase tracking-[0.28em] text-metal">
              {CONTACT.address.district} · {CONTACT.address.city}
            </p>

            <p className="mt-3 max-w-md text-sm leading-7 text-noir/70">
              {CONTACT.address.street} — pour un déjeuner, un goûter ou un
              verre au coucher du soleil.
            </p>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.25em] text-metal transition-colors duration-500 hover:text-or"
            >
              Voir l&apos;itinéraire
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================
          LE SOIR — LE FINAL CTA DE LA PAGE

          ORDRE DU 2026-10-29 — « La section du final cta retire. et organise
          mieux la section qui la precede pour que ce soit un finalcta. »
          Le `ReserveBanner` qui fermait la page est donc retiré : deux
          bandeaux de sortie collés l'un à l'autre disaient la même chose
          deux fois. La planche du soir devient LA sortie — l'image en
          largeur, puis son bandeau de nuit qui porte le titre, le propos et
          les trois portes du lieu : la table à réserver, le restaurant, la
          boîte.
      ========================================================= */}

      <section className="border-t border-ivoire/10">
        <div className="relative h-[58vh] min-h-[440px]">
          <Image
            src={NUBI_IMAGES.nuitTerrasseTables}
            alt="Les tables de la terrasse un soir, sous les lumières"
            fill
            sizes="100vw"
            className="h-full w-full object-cover object-[50%_42%]"
          />
        </div>

        {/* La nuit du lieu sous la photo : le titre s'écrit dans le bandeau,
            jamais sur l'image. */}
        <div className="nubi-nuit border-t border-ivoire/10 bg-nuit px-6 py-20 md:px-10 md:py-28">
          <div className="nubi-shell flex flex-col items-center gap-7 text-center">
            <Eyebrow tone="lumiere" className="justify-center">
              {CONTACT.address.district} · {CONTACT.address.city}
            </Eyebrow>

            <Display className="text-[clamp(2.4rem,5.4vw,4.6rem)]">
              À ciel ouvert,
              <br />
              <span className="text-or">jusqu&apos;au soir.</span>
            </Display>

            <p className="max-w-md text-base leading-8 text-ivoire/70">
              Une table face à l&apos;eau, du déjeuner à l&apos;heure dorée.
              La terrasse garde votre place dehors.
            </p>

            <Cta href="/book" className="mt-2">
              Réserver une table
            </Cta>

            <div className="mt-4 flex flex-col items-center justify-center gap-7 sm:flex-row sm:gap-12">
              <UnderlineLink href="/restaurant" tone="or">
                Le restaurant
              </UnderlineLink>

              <UnderlineLink href="/club" tone="or">
                Découvrir la nuit
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
