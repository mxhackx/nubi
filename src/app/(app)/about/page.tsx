"use client";

import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import {
  Display,
  Eyebrow,
  PageHero,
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
      {/* LE HERO — ORDRE DU 2026-10-30 (« le hero [...] ne va pas »).
          Sa ligne de pied portait l'adresse ET « Bar · Restaurant · Club » :
          l'adresse est déjà dans la section « Le lieu », juste avant le pied
          de page, et le triptyque dit les trois activités. La ligne est donc
          retirée — le cadre respire, la photo reste seule avec son titre, sa
          phrase et sa porte. La porte, elle, devient l'action de la page
          (« Réserver une table ») : « Nous trouver » appartient à la section
          du lieu, qui la porte à son adresse. */}
      <PageHero
        image={NUBI_IMAGES.facadeNuitLarge}
        alt="La façade du NUBI illuminée, vue large depuis la rue de nuit"
        eyebrow="À propos"
        title="Un lieu."
        accent="Une culture."
        lead="NUBI est un lieu pensé autour de la cuisine, de la musique, du design et de la rencontre. Une expérience cohérente, de l'assiette à l'atmosphère."
        cta="Réserver une table"
        ctaHref="/book"
        tone="or"
      />

      {/* PREMIÈRE SECTION — L'ESPRIT ET LES TROIS IMAGES.
          ORDRE DU 2026-10-30 (« le truc en bas du hero [...] ne va pas »).
          Le bloc « L'esprit NUBI » ouvrait sur une seconde définition du lieu,
          alors que la phrase du hero en donnait déjà une. Il ne répète plus :
          il nomme les trois gestes du triptyque, puis la bande de photos lui
          appartient — elle n'est plus une section à part. Deux blocs de texte
          qui se répondent (le titre à gauche, la phrase à droite), puis les
          trois temps en pleine largeur : une seule section, une seule idée.
          La bande des trois photos est conservée telle quelle (validée). */}
      <section
        id="esprit"
        className="relative overflow-hidden bg-blanc pt-20 md:pt-28"
      >
        <div className="nubi-shell">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow tone="or">L&apos;esprit NUBI</Eyebrow>

              <Display className="mt-7 text-[clamp(2.2rem,5.2vw,4.6rem)]">
                Trois gestes,
                <br />
                <span className="text-or">un même lieu.</span>
              </Display>
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-8 text-encre/70">
                La cuisine rencontre la musique. Le jour rencontre la nuit.
                Les traditions rencontrent les nouvelles façons de créer, de
                partager et de vivre.
              </p>

              <p className="mt-5 text-sm leading-7 text-encre/60">
                Chaque détail de NUBI est pensé pour que ces mondes tiennent
                ensemble, de l&apos;assiette à l&apos;espace, de l&apos;accueil
                à l&apos;atmosphère.
              </p>
            </div>
          </div>
        </div>

        {/* La bande des trois temps reste une bande de photos, mais elle
            redevient des PHOTOS : à 30 % sur un fond noir, elles lisaient
            « trois panneaux vides » au milieu d'une page blanche. Chaque cadre
            declare son fond d'encre (`bg-noir`), ce qui rend l'ivoire a tout ce
            qui s'ecrit dessus, et le titre le dit explicitement — un titre sans
            classe de couleur herite de l'encre de la page et disparait sur la
            photo. */}
        <div className="mt-14 grid grid-cols-1 md:mt-20 md:grid-cols-3">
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

      {/* DEUXIÈME SECTION — LE LIEU, AU JOUR.
          ORDRE DU 2026-10-30 (« le truc juste avant le footer [...] ne va
          pas »). L'ancienne bande de 85 vh répétait l'adresse et les horaires
          sur une photo nocturne pleine largeur, comme un second hero. Elle
          devient une section de jour : une photo contenue, l'adresse, les
          horaires et la porte, dans la même grille que le reste du site. Le
          fond de perle (`bg-perle`, la veinure claire de la dalle) sépare la
          section sans filet — les séparateurs sont retirés partout.
          Le comptoir de l'ancienne bande « Une culture vivante » n'est pas
          repris : c'est la façade de jour qui ouvre le lieu, en écho au hero
          de nuit, sans répéter les photos du triptyque. */}
      <section id="le-lieu" className="relative overflow-hidden bg-perle">
        <div className="nubi-shell py-20 md:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-6">
              <Eyebrow tone="or">Le lieu</Eyebrow>

              <Display className="mt-7 text-[clamp(2.1rem,4.6vw,4.1rem)]">
                Retrouvez-nous
                <br />
                <span className="text-or">à Cotonou.</span>
              </Display>

              <p className="mt-7 max-w-lg text-base leading-8 text-encre/70">
                Le lieu a été imaginé comme un espace vivant, capable
                d&apos;accueillir aussi bien un dîner qu&apos;une soirée,
                une rencontre ou un événement privé.
              </p>

              <div className="mt-8 flex items-start gap-4">
                <span className="mt-3 h-px w-8 bg-metal" />

                <div>
                  <p className="text-sm font-medium text-encre">
                    {CONTACT.address.street}, {CONTACT.address.district}
                  </p>

                  <p className="mt-1 text-sm text-encre/60">
                    {CONTACT.address.city}, {CONTACT.address.country}
                  </p>
                </div>
              </div>

              <UnderlineLink href="/contact" className="mt-9">
                Nous trouver
              </UnderlineLink>
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <div className="relative aspect-[4/3] overflow-hidden bg-noir">
                <img
                  src={NUBI_IMAGES.terrasseFacadeJour}
                  alt="La façade du NUBI et sa terrasse vues de jour"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-8 divide-y divide-encre/10 border-y border-encre/10">
                {HOURS.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-center justify-between py-3.5 text-[10px] uppercase tracking-[0.2em]"
                  >
                    <span className="text-encre/60">{row.days}</span>

                    <span
                      className={
                        row.time === "Fermé" ? "text-encre/60" : "text-or"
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
      </section>

      {/* LA BANDE « UNE CULTURE VIVANTE » EST RETIRÉE LE 2026-10-29 (« retire
          ça sur la page à propos : Une culture vivante / Une cuisine qui
          évolue / NUBI imagine une cuisine libre… / La carte évolue au fil
          des envies… ainsi que la photo juste en haut »). La photographie du
          comptoir part avec le texte qu'elle illustrait : la bande des trois
          principes, juste au-dessus, dit déjà la cuisine, la musique et la
          rencontre. `comptoirService` reste sur `/galerie` et dans l'album de
          la salle. */}

      {/* LA BANDE « DÉCOUVREZ / LES ÉVÉNEMENTS NUBI » EST RETIRÉE LE
          2026-10-29 (« retire ça aussi : Découvrez / Les événements NUBI »),
          puis SON BANDEAU DE SORTIE LE 2026-10-30 (« retire tous les final CTA
          sauf celui de la page d'accueil »). « Venez vivre l'expérience » et sa
          porte « Le lieu en images » sont donc retirés à leur tour : la page
          d'histoire se ferme sur son récit, et ses portes — l'agenda, la
          galerie, la table — sont dans le bandeau du haut, la reprise rapide et
          le pied. */}
    </main>
  );
}
