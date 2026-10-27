"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  MapPin,
  Martini,
  Sun,
  Waves,
} from "lucide-react";
import { NUBI_IMAGES, TERRACE_GALLERY } from "@/lib/nubi/images";
import { fetchGallery, type ApiGalleryAlbum } from "@/lib/nubi/api";
import { CONTACT } from "@/lib/nubi/brand";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
  UnderlineLink,
} from "@/app/(app)/components/nubi-ui";
import {
  CarteDuLieu,
  RendezVousDuLieu,
} from "@/app/(app)/components/lieu-extraits";

/* Le repli local (mêmes fichiers que le seed de la galerie) garde la
   grille remplie tant que l'API ne répond pas. */
const FALLBACK_GALLERY: string[] = [...TERRACE_GALLERY];

function firstAlbumUrls(albums: ApiGalleryAlbum[]): string[] {
  const [album] = [...albums].sort(
    (left, right) => left.position - right.position
  );

  if (!album) {
    return [];
  }

  return [...album.images]
    .sort((left, right) => left.position - right.position)
    .map((image) => image.media?.url ?? "")
    .filter(Boolean);
}

/* Les trois temps du jour, comme les trois principes du restaurant : un
   numéro, une image, un texte. La photo est en haut de la cellule,
   l'écriture dessous — rien n'est posé sur l'image. */
const moments = [
  {
    number: "01",
    title: "Matin",
    label: "Lumière douce",
    text: "Un café, l'air du large, la terrasse qui s'éveille.",
    Icon: Sun,
    image: NUBI_IMAGES.terrasseCabanesAlignees,
    alt: "La terrasse au matin",
  },
  {
    number: "02",
    title: "Après-midi",
    label: "Sous le soleil",
    text: "Déjeuner, discuter, laisser le temps ralentir.",
    Icon: Waves,
    image: NUBI_IMAGES.terrasseChaisesColoriees,
    alt: "Une table d'après-midi sur la terrasse",
  },
  {
    number: "03",
    title: "Sunset",
    label: "Golden hour",
    text: "La lumière descend, les verres arrivent.",
    Icon: Martini,
    image: NUBI_IMAGES.soireeCocktailTerrasse,
    alt: "Un cocktail sur la terrasse au coucher du soleil",
  },
];

/* La mosaïque de la galerie : deux cellules en haut (7/5), trois en bas
   (4/4/4). Les hauteurs sont données par l'aspect, jamais par un décalage
   — le jour ne se bouscule pas. */
const galleryCells = [
  "col-span-2 aspect-[1.15] md:col-span-7",
  "col-span-2 aspect-[1.15] md:col-span-5",
  "col-span-1 aspect-[0.85] md:col-span-4",
  "col-span-1 aspect-[0.85] md:col-span-4",
  "col-span-2 aspect-[1.5] md:col-span-4",
];

export default function TerrassePage() {
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchGallery("TERRASSE")
      .then((albums) => {
        const urls = firstAlbumUrls(albums);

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

  /* Une image demandée hors de la réponse revient au repli local : la
     grille ne se vide jamais, même si l'album de la base est court. */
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
        eyebrow="NUBI · Cotonou · Terrasse"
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
          01 — LE DEHORS (le manifeste, deux colonnes)
      ========================================================= */}

      <section
        id="esprit"
        className="nubi-voile-ciel relative border-t border-ivoire/10 py-28 text-noir md:py-40"
      >
        <div className="nubi-shell relative">
          <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-start lg:gap-24">
            <div>
              <Eyebrow tone="or">01 / Le dehors</Eyebrow>

              <Display className="mt-8 text-[clamp(2.1rem,4.6vw,4.1rem)] text-noir">
                Le soleil,
                <br />
                <span className="text-vert">le vent,</span>
                <br />
                <span className="text-noir/70">et le temps.</span>
              </Display>

              <div className="mt-16 hidden text-[10px] uppercase tracking-[0.3em] lg:block">
                <span className="text-or">Terrasse</span>
                <span className="mx-3 text-noir/70">/</span>
                <span className="text-noir/70">Cotonou</span>
              </div>
            </div>

            <div className="md:pt-4">
              <p className="max-w-[820px] font-revolve text-[1.6rem] leading-[1.2] tracking-[-0.02em] text-noir md:text-[2.1rem]">
                Une autre manière de vivre <span className="font-revolve">NUBI</span> : un espace de respiration, où
                la lumière prend autant de place que la table.
              </p>

              <p className="mt-10 max-w-md border-t border-noir/10 pt-8 text-sm leading-7 text-noir/70">
                La terrasse ne demande pas qu&apos;on se presse. Elle est
                ouverte sur l&apos;air du large, elle change de visage avec le
                jour, et elle garde le même rythme du premier café au dernier
                verre.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          02 — LES HEURES (les trois temps, en cellules photo)
      ========================================================= */}

      <section id="heures" className="py-28 md:py-40">
        <div className="nubi-shell">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="02 / Les heures"
              title="Au fil"
              accent="des heures."
              tone="or"
            />

            <p className="max-w-sm text-sm leading-7 text-noir/70">
              La terrasse change naturellement de visage au fil de la journée.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {moments.map((moment) => (
              <article
                key={moment.number}
                className="nubi-glass-jour group flex flex-col"
              >
                <div className="relative aspect-[0.95] overflow-hidden">
                  <Image
                    src={moment.image}
                    alt={moment.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="nubi-photo nubi-crop-centre transition duration-1000 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col p-8">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] tracking-[0.25em] text-metal">
                      {moment.number}
                    </span>

                    <moment.Icon
                      className="h-5 w-5 text-lumiere"
                      strokeWidth={1}
                    />
                  </div>

                  <div className="mt-16">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-ivoire/70">
                      {moment.label}
                    </p>

                    <h3 className="mt-3 font-revolve text-[2.2rem] leading-[0.86] tracking-[-0.02em] text-ivoire">
                      {moment.title}
                    </h3>

                    <p className="mt-5 max-w-xs text-sm leading-7 text-ivoire/70">
                      {moment.text}
                    </p>
                  </div>
                </div>

                <div className="h-px w-0 bg-or transition-all duration-500 group-hover:w-full" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          03 — LA GALERIE (la mosaïque du lieu)
      ========================================================= */}

      <section
        id="galerie"
        className="relative border-t border-ivoire/10 py-28 md:py-40"
      >
        <div className="nubi-shell">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="03 / La galerie"
              title="Vue"
              accent="sur la mer."
              tone="or"
            />

            <p className="max-w-sm text-sm leading-7 text-noir/70">
              Les mêmes tables, la même lumière, selon l&apos;heure où
              l&apos;on s&apos;assoit.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-4">
            {isGalleryLoading
              ? galleryCells.map((cellClasses, index) => (
                  <div
                    key={`skeleton-${index}`}
                    className={`${cellClasses} animate-pulse border border-noir/10 bg-noir/[0.06]`}
                  />
                ))
              : galleryCells.map((cellClasses, index) => (
                  <div
                    key={photo(index)}
                    className={`relative overflow-hidden border border-noir/10 transition-colors duration-500 hover:border-or ${cellClasses}`}
                  >
                    <Image
                      src={photo(index)}
                      alt={`La terrasse, image ${index + 1}`}
                      fill
                      /* Mesure du 2026-10-27 : la hint ne disait pas la
                         vérité de la grille. À 390, le cadre rend 325 px et
                         `50vw` faisait télécharger 195 px (agrandi 1,7×) ; à
                         1440, le grand cadre de tête rend 748 px et `33vw`
                         n'en livrait que 475. Une seule hint pour toutes les
                         cellules : elle dit la plus grande. */
                      sizes="(min-width: 768px) 52vw, 85vw"
                      className="nubi-photo nubi-crop-centre transition duration-1000 hover:scale-[1.04]"
                    />
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          04 — LE LIEU (où s'asseoir dehors)
      ========================================================= */}

      <section
        id="lieu"
        className="relative border-t border-ivoire/10 py-28 md:py-40"
      >
        <div className="nubi-shell">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <Eyebrow tone="or">04 / Le lieu</Eyebrow>

              <Display className="mt-8 text-[clamp(2.1rem,4.6vw,4.1rem)] text-noir">
                Vingt minutes
                <br />
                <span className="text-vert">hors de la ville.</span>
              </Display>

              <p className="mt-10 max-w-lg text-base leading-8 text-noir/70">
                La terrasse est la première chose que l&apos;on voit en
                arrivant : une ligne de tables face à l&apos;eau, à Togbin,
                sur la Route des Pêches.
              </p>
            </div>

            <div className="nubi-glass-jour relative overflow-hidden p-8 md:p-12">
              <span className="flex h-16 w-16 items-center justify-center border border-metal/70">
                <MapPin className="h-7 w-7 text-metal" strokeWidth={1} />
              </span>

              <h3 className="mt-10 font-revolve text-4xl leading-none tracking-[-0.02em] text-ivoire">
                {CONTACT.address.city}
              </h3>

              <p className="mt-4 max-w-[400px] text-sm leading-7 text-ivoire/70">
                {CONTACT.address.street}, {CONTACT.address.district},{" "}
                {CONTACT.address.city} — pour un déjeuner, un goûter ou un
                verre au coucher du soleil.
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.25em] text-metal transition-colors duration-500 hover:text-lumiere"
              >
                Voir l&apos;itinéraire
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          05 — CE QU'ON Y SERT (brief du 2026-10-27 : « présente 3 plats et
          3 cocktails, avec photos », et « deux boutons en bas de section :
          Voir la carte, Réserver »)

          La bande ne recopie pas la carte : six extraits puisés dans
          `/api/menu`, trois de la table puis trois du bar — l'ordre du brief,
          plats d'abord. Les visuels viennent de la base, les prix jamais :
          la carte se remet en salle.
      ========================================================= */}

      <section
        id="carte"
        className="relative border-t border-ivoire/10 py-28 md:py-40"
      >
        <div className="nubi-shell">
          <Eyebrow tone="or">05 / Ce qu&apos;on y sert</Eyebrow>

          <Display className="mt-8 text-[clamp(2.1rem,4.6vw,4.1rem)] text-noir">
            Trois plats,
            <br />
            <span className="text-vert">trois cocktails.</span>
          </Display>

          <p className="mt-8 max-w-lg text-base leading-8 text-noir/70">
            La terrasse sert la carte du lieu : ce qui sort de la cuisine
            s&apos;y pose à shared, et ce que le bar mixe y prend le soleil
            bas de fin de journée.
          </p>

          <div className="mt-16">
            <CarteDuLieu />
          </div>

          {/* Les deux portes de la bande, en bas de section comme le demande
              le brief. `Cta` est le primitif partagé du site — la plaque du
              jour, son cerne, son écriture blanche — et les deux se
              distinguent par la densité : la carte entière se prend en pleine
              plaque, la réservation reste une porte posée à côté. */}
          <div className="mt-16 flex flex-wrap items-center gap-6">
            <Cta href="/carte">Voir la carte</Cta>

            <Cta href="/book" variant="outline">
              Réserver
            </Cta>
          </div>
        </div>
      </section>

      {/* =========================================================
          06 — LES RENDEZ-VOUS DU DEHORS (brief du 2026-10-27 : « ajoute les
          événements des Terrasses en bas de page »)

          Le lieu se filtre à la source — `/api/news?space=TERRASSE` —, pas
          dans le navigateur. Les cartes portent leur photographie, leur date
          et leur heure ; rien n&apos;est écrit sur l&apos;image.
      ========================================================= */}

      <section
        id="rendez-vous"
        className="relative border-t border-ivoire/10 py-28 md:py-40"
      >
        <div className="nubi-shell">
          <Eyebrow tone="or">06 / Les rendez-vous du dehors</Eyebrow>

          <Display className="mt-8 text-[clamp(2.1rem,4.6vw,4.1rem)] text-noir">
            Le soleil
            <br />
            <span className="text-vert">a son programme.</span>
          </Display>

          <div className="mt-16">
            <RendezVousDuLieu space="TERRASSE" />
          </div>
        </div>
      </section>

      {/* =========================================================
          LE SOIR (la planche pleine largeur, puis la porte unique)

          Une seule bande de fin : la photo du soir pose le lieu, son
          bandeau d'encre porte le titre et les deux portes latérales. La
          réservation, elle, n'est plus dite deux fois — le `ReserveBanner`
          qui suit en est la seule voix.
      ========================================================= */}

      <section className="border-t border-ivoire/10">
        <div className="relative h-[70vh] min-h-[460px]">
          <Image
            src={NUBI_IMAGES.soireeTerrasseBar}
            alt="Fin de journée sur la terrasse"
            fill
            sizes="100vw"
            className="nubi-photo nubi-crop-bas"
          />
        </div>

        {/* La nuit du lieu sous la photo : le titre s'écrit dans le bandeau,
            jamais sur l'image. */}
        <div className="nubi-nuit border-t border-ivoire/10 bg-nuit px-6 py-16 md:px-10 md:py-20">
          <div className="nubi-shell flex flex-col items-center gap-7 text-center">
            <Eyebrow tone="lumiere">
              {CONTACT.address.district} · {CONTACT.address.city}
            </Eyebrow>

            <Display className="text-[clamp(2.1rem,4.6vw,4.1rem)]">
              À ciel ouvert,
              <br />
              <span className="text-or">jusqu&apos;au soir.</span>
            </Display>

            <div className="flex flex-col items-center justify-center gap-7 sm:flex-row sm:gap-12">
              <UnderlineLink href="/restaurant" tone="or">
                Voir aussi le restaurant
              </UnderlineLink>

              <UnderlineLink href="/club" tone="or">
                Découvrir la nuit
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      {/* La terrasse n'envoie pas à la réservation, déjà ouverte dans le
          header et le pied : elle passe le flambeau au lieu d'à côté, celui
          où l'on mange quand le soleil baisse. */}
      <ReserveBanner
        eyebrow="NUBI · Cotonou · Terrasse"
        title="Le soleil"
        accent="vous attend."
        lead="Du petit déjeuner au golden hour, la terrasse NUBI vous garde une place dehors."
        cta="Le restaurant, ensuite"
        ctaHref="/restaurant"
      />
    </main>
  );
}
