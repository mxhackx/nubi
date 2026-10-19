"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import {
  Display,
  Eyebrow,
  PageHero,
  ReserveBanner,
  UnderlineLink,
} from "../components/nubi-ui";

const principles = [
  {
    number: "01",
    title: "Cuisine",
    text: "Des assiettes pensées pour être découvertes, partagées et appréciées ensemble, au fil des produits et des saisons.",
    image: NUBI_IMAGES.plateauFruitsDeMer,
  },
  {
    number: "02",
    title: "Musique",
    text: "Des rendez-vous et des sélections qui donnent au lieu son rythme, du premier verre jusqu'au bout de la nuit.",
    image: NUBI_IMAGES.soireeNeon4,
  },
  {
    number: "03",
    title: "Rencontre",
    text: "Un espace ouvert où les gens viennent manger, écouter, découvrir et se retrouver, sans jamais se croiser par hasard.",
    image: NUBI_IMAGES.evenementDecorFleurs,
  },
];

export default function AboutPage() {
  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.facadeNuitLarge}
        alt="La façade du NUBI illuminée, vue large depuis la rue de nuit"
        eyebrow="NUBI · À propos"
        title="Un lieu."
        accent="Une culture."
        lead="NUBI est un lieu pensé autour de la cuisine, de la musique, du design et de la rencontre. Une expérience cohérente, de l'assiette à l'atmosphère."
        cta="Nous trouver"
        ctaHref="/contact"
        tone="or"
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:inline">
              Bar · Restaurant · Nightlife
            </span>
          </>
        }
      />

      {/* Une page de jour ne porte pas de `Glow` : la veilleuse colorée est
          un geste de nuit, sur le blanc elle ne fait qu'une tache. Le fond
          prend le blanc de la marque (`--nubi-blanc`, #eef3f7) et les bandes
          de photos restent des bandes de photos. */}
      <section className="relative overflow-hidden py-28 md:py-40">

        <div className="nubi-shell relative">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow tone="or" rule>
                L&apos;esprit NUBI
              </Eyebrow>

              <Display className="mt-8 text-[clamp(2.2rem,5.2vw,4.6rem)]">
                NUBI est né d&apos;une idée simple : créer un endroit où
                les choses se rencontrent naturellement.
              </Display>
            </div>

            <div className="flex items-end lg:col-span-5">
              <div>
                <p className="text-sm leading-7 text-ivoire/60">
                  La cuisine rencontre la musique. Le jour rencontre la
                  nuit. Les traditions rencontrent les nouvelles façons de
                  créer, de partager et de vivre.
                </p>

                <p className="mt-6 text-sm leading-7 text-ivoire/60">
                  Chaque détail de NUBI est pensé pour créer une expérience
                  cohérente, de l&apos;assiette à l&apos;espace, de
                  l&apos;accueil à l&apos;atmosphère.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* La bande des trois temps reste une bande de photos, mais elle
          redevient des PHOTOS : à 30 % sur un fond noir, elles lisaient
          « trois panneaux vides » au milieu d'une page blanche. Chaque cadre
          declare son fond d'encre (`bg-noir`), ce qui rend l'ivoire a tout ce
          qui s'ecrit dessus, et le titre le dit explicitement — un titre sans
          classe de couleur herite de l'encre de la page et disparait sur la
          photo. */}
      <section className="border-y border-ivoire/10">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {principles.map((item, index) => (
            <div
              key={item.number}
              className={`group relative min-h-[560px] overflow-hidden bg-noir border-ivoire/10 ${
                index !== principles.length - 1 ? "md:border-r" : ""
              }`}
            >
              {/* Pleine lumière, pleine couleur : la bande du bas porte
                  seule l'écriture (loi du 2026-10-17, « on va aussi eviter
                  d'assombrir certaines images »). BANDE = BLOC DE TEXTE : à
                  `h-[48%]` les titres de 38 px tombaient à 1,96-2,88:1 au min ;
                  à 54 % et `via` 85 ils tiennent 3,65 à 6,62 et le corps 5,52 à
                  7,43, 0 % sous les seuils. Le liseré du haut suit la même loi,
                  relevé à 18 % depuis un noir opaque passé à 85 % à mi-course :
                  le numéro de 10 px, à 34 px du bord, ne tenait que 3,77-3,81
                  sur le plateau de fruits de mer et le décor fleuri ; il lit
                  désormais 13,1 à 15,8. */}
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-[1.045]"
              />

              <div className="absolute inset-x-0 bottom-0 h-[54%] bg-gradient-to-t from-noir via-noir/85 to-transparent" />

              <div className="absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-noir via-noir/85 to-transparent" />

              <div className="relative flex min-h-[560px] flex-col justify-between p-7 md:p-9">
                <span className="text-[10px] tracking-[0.25em] text-metal">
                  [{item.number}]
                </span>

                <div>
                  <h3 className="font-revolve text-[clamp(2.4rem,3.4vw,3.4rem)] leading-[0.9] tracking-[-0.02em] text-ivoire">
                    {item.title}
                  </h3>

                  <p className="mt-5 max-w-sm text-sm leading-7 text-ivoire/70">
                    {item.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden py-28 md:py-40">
        <div className="nubi-shell relative">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            {/* Le cadre photo declare son propre fond d'encre : c'est ce qui
                rend l'ivoire a l'etiquette posee en bas de l'image, alors que
                toute la page autour est ecrite a l'encre. */}
            <div className="relative aspect-[4/5] overflow-hidden bg-noir">
              <img
                src={NUBI_IMAGES.comptoirService}
                alt="La cuisine de NUBI"
                className="h-full w-full object-cover transition duration-1000 hover:scale-105"
              />

              <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-noir/75 to-transparent" />

              <span className="absolute bottom-6 left-6 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                {CONTACT.address.district} · {CONTACT.address.city}
              </span>
            </div>

            <div>
              <Eyebrow tone="or" rule className="mb-8">
                Une culture vivante
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                Une cuisine
                <br />
                <span className="text-or">qui évolue.</span>
              </Display>

              <p className="mt-9 max-w-md text-sm leading-7 text-ivoire/60">
                NUBI imagine une cuisine libre, généreuse et contemporaine,
                inspirée par son environnement, ses produits et les personnes
                qui la font vivre.
              </p>

              <p className="mt-5 max-w-md text-sm leading-7 text-ivoire/60">
                La carte évolue au fil des envies, des saisons et des
                expériences que nous voulons partager.
              </p>

              <UnderlineLink href="/carte" className="mt-10">
                Découvrir la carte
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      <section className="relative min-h-[85vh] overflow-hidden bg-noir">
        <img
          src={NUBI_IMAGES.terrasseFacadeJour}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Le voile plat `bg-noir/55` et le `brightness-[0.65]` cumules
            eteignaient la facade sur toute la surface : l'unique appui du
            texte est desormais la nappe de gauche, qui ne couvre que la
            moitie ou le texte tombe. */}
        <div className="absolute inset-0 bg-gradient-to-r from-noir via-noir/60 to-transparent" />

        <div className="nubi-shell relative z-10 flex min-h-[85vh] flex-col justify-end py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow tone="or" rule className="mb-8">
                Le lieu
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                Retrouvez-nous
                <br />
                <span className="text-metal-violet">à Cotonou.</span>
              </Display>

              <p className="mt-8 max-w-md text-sm leading-7 text-ivoire/60">
                Le lieu a été imaginé comme un espace vivant, capable
                d&apos;accueillir aussi bien un dîner qu&apos;une soirée,
                une rencontre ou un événement privé.
              </p>

              <UnderlineLink href="/contact" className="mt-10">
                Nous trouver
              </UnderlineLink>
            </div>

            <div className="lg:col-span-5 lg:col-start-8 lg:pt-24">
              <div className="border-t border-ivoire/15 pt-6">
                <div className="flex items-start gap-4">
                  <span className="mt-1 h-px w-8 bg-metal" />

                  <div>
                    <p className="text-sm font-medium text-ivoire">
                      {CONTACT.address.street}, {CONTACT.address.district}
                    </p>

                    <p className="mt-1 text-sm text-ivoire/60">
                      {CONTACT.address.city}, {CONTACT.address.country}
                    </p>
                  </div>
                </div>

                <div className="mt-8 divide-y divide-ivoire/10 border-y border-ivoire/10">
                  {HOURS.map((row) => (
                    <div
                      key={row.days}
                      className="flex items-center justify-between py-3.5 text-[10px] uppercase tracking-[0.2em]"
                    >
                      <span className="text-ivoire/60">{row.days}</span>

                      <span
                        className={
                          row.time === "Fermé"
                            ? "text-ivoire/60"
                            : "text-or"
                        }
                      >
                        {row.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cette bande de lien était une bande d'encre : sur la page de jour,
          le titre sans classe de couleur héritait de l'encre et disparaissait
          sur le noir. Elle avait pris l'argent, l'argent est retiré du site :
          elle reprend le blanc de la page et le filet du haut suffit à la
          séparer. Le titre dit sa couleur lui-même (`text-noir`) et le survol
          garde une écriture claire, parce que `--nubi-or` vaut le violet
          profond sur le jour et que l'encre ne s'y lit pas (2,9). */}
      <section className="border-t border-ivoire/10">
        <div className="nubi-shell">
          <Link
            href="/events"
            className="group flex items-center justify-between py-10"
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-metal">
                Découvrez
              </p>

              <p className="mt-3 font-revolve text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[0.9] tracking-[-0.02em] text-noir">
                Les événements NUBI
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center border border-ivoire/15 text-ivoire/60 transition-all duration-500 group-hover:border-or group-hover:bg-or group-hover:text-blanc">
              <ArrowUpRight
                size={19}
                className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* La page se ferme sur les images du lieu : la réservation occupe déjà
          le header et le pied, et l'histoire se voit mieux qu'elle ne se promet. */}
      <ReserveBanner
        eyebrow="NUBI · À propos"
        title="Venez vivre"
        accent="l'expérience."
        lead="Une table, un verre, une soirée ou simplement l'envie de découvrir NUBI."
        tone="or"
        cta="Le lieu en images"
        ctaHref="/galerie"
      />
    </main>
  );
}
