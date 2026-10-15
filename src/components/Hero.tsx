import Image from "next/image";
import Reveal from "./Reveal";
import AccordionGallery from "./ui/AccordionGallery";
import Bouton from "./ui/Bouton";
import { CONTACT, HOURS } from "@/lib/content";

/* =========================================================
   HERO DE L'ACCUEIL

   Deux lectures d'un même écran, une seule écriture :
     · en portrait (sous lg), la photo de la maison prend tout l'écran et
       l'écriture passe en crème — c'est la page d'accueil d'un téléphone,
       elle s'ouvre sur le lieu, pas sur une carte de couleur ;
     · à partir de lg, le blanc revient, la photo reprend sa colonne de
       droite et le texte ses couleurs d'encre.

   Le fond de portrait est la recette éprouvée des heroes de pages
   secondaires : l'argent tient la place pendant la charge, un voile descend
   sur l'encre pour porter le texte. La photo est la même des deux côtés —
   une seule adresse à tenir à jour.
========================================================= */

const PHOTO = "/images/nubi-nuit-illumine-3.webp";
const PHOTO_ALT = "Le NUBI de nuit, terrasses et façade illuminées";

export default function Hero() {
  /* Le hero tient son premier écran en portrait — la photo est le fond de la
     page — et se dimensionne sur son contenu à partir de lg : 96 px de blanc,
     la photo, 96 px. Forcer 100 svh sous une colonne de 520 px rendait 147 px
     d'air en haut et autant en bas ; sur un grand écran, c'est le vide qui
     prenait l'expansion. Le trait du dessus laisse donc pointer la section
     suivante, ce qui se lit comme une invite à descendre. */
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden py-20 sm:py-24 lg:min-h-0">
      {/* Le fond de portrait : toute la hauteur du hero, jamais une bande. */}
      <div className="argent absolute inset-0 lg:hidden" aria-hidden="true">
        <Image src={PHOTO} alt="" fill priority sizes="100vw" className="object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, var(--veil-3) 0%, var(--veil-5) 55%, var(--veil-7) 100%)",
          }}
        />
      </div>

      {/* La nappe : un halo de violet très dilué derrière le titre, un reflet
          d'argent derrière la photo. Aucun des deux ne prend de place — la
          lumière change, pas la disposition. Ils n'ont de sens que sur le
          blanc, donc ils restent à partir de lg. */}
      <span
        aria-hidden="true"
        className="nappe -left-16 top-1/3 hidden h-80 w-80 bg-brand/10 lg:block"
      />
      <span
        aria-hidden="true"
        className="nappe -right-10 top-20 hidden h-96 w-96 bg-argent/22 lg:block"
      />

      <div className="shell relative z-10 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        {/* La colonne de gauche occupe la même bande que la photo, mais elle y
            centre son écriture. Le texte étant désormais centré lui aussi,
            épingler le chapeau en haut et la ligne de pied en bas laissait un
            trou de 300 px entre les deux appels et l'adresse — la colonne se
            tenait par ses deux extrémités, et plus rien ne portait le milieu.
            Le bloc se pose donc à mi-hauteur de la photo, avec son rythme
            interne (12 px de respiration avant la ligne de pied). Le texte,
            lui, se centre des deux côtés du seuil : en portrait parce que le
            hero n'est qu'un écran de photo, sur le blanc du desktop parce que
            la colonne a sa propre largeur et que rien ne forçait ses lignes à
            s'étirer. */}
        <div className="flex flex-col text-center lg:justify-center">
          <div>
            <Reveal>
              <p className="eyebrow text-canvas/85 lg:text-wine">
                {CONTACT.district} · {CONTACT.city} — Bar, table et nuit
              </p>
            </Reveal>

            <Reveal delay={90}>
              <h1 className="face-display mt-6 text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.12] text-canvas lg:text-ink">
                On vient pour un verre, on reste pour la nuit.
              </h1>
            </Reveal>

            <Reveal delay={170}>
              <p className="mx-auto mt-6 max-w-xl text-[0.9375rem] leading-relaxed text-canvas/82 lg:text-ink-soft">
                Des terrasses face à la Route des Pêches, un comptoir de cocktails signatures,
                une piste qui se remplit après minuit — et, bientôt, un restaurant gastronomique.
              </p>
            </Reveal>

            {/* Les deux appels se retournent avec le fond, comme tout le reste du
                site : sous 1024 px la page s'ouvre sur la photo et les deux
                plaques prennent la finition de nuit — la pleine se charge du
                violet, la nue garde le crème. Sur le blanc du desktop, elles
                reprennent celle de la maison. Deux portées donc, posées d'une
                classe utilitaire — la plaque vit dans la couche `components`,
                une utilitaire la bat.

                En portrait, la rangée ne se pile plus : le premier appel se
                colle au bord gauche, le second au bord droit, et l'espace utile
                du premier écran les sépare. Ils reviennent côte à côte, centrés
                sous le titre, dès que le blanc reprend sa colonne. Le corpo est
                celui du `md` : à 360 px, deux `lg` se touchaient déjà. */}
            <Reveal delay={240}>
              <div className="mt-9 flex w-full items-center justify-between gap-3 lg:justify-center lg:gap-3">
                <Bouton href="/book" taille="md" fond="sombre" className="lg:hidden">
                  Réserver
                </Bouton>
                <Bouton href="/book" taille="lg" className="hidden lg:inline-flex">
                  Réserver
                </Bouton>
                <Bouton
                  href="/carte"
                  taille="md"
                  variante="nue"
                  fond="sombre"
                  className="lg:hidden">
                  Voir la carte
                </Bouton>
                <Bouton href="/carte" taille="lg" variante="nue" className="hidden lg:inline-flex">
                  Voir la carte
                </Bouton>
              </div>
            </Reveal>
          </div>

          <Reveal delay={320}>
            <dl className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-t border-canvas/20 pt-6 text-[0.8125rem] text-canvas lg:justify-center lg:border-[var(--color-line)] lg:text-ink">
              <div>
                <dt className="eyebrow text-[0.625rem] text-canvas/60 lg:text-wine">Service</dt>
                <dd className="mt-1.5">
                  {HOURS[0].days.split(" — ")[0]} — {HOURS[1].days.split(" — ")[1]}, dès 18:00
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.625rem] text-canvas/60 lg:text-wine">Adresse</dt>
                <dd className="mt-1.5">
                  <a
                    href={CONTACT.maps}
                    target="_blank"
                    rel="noreferrer"
                    className="navlink text-canvas/85 lg:text-ink-soft"
                  >
                    {CONTACT.street}, {CONTACT.district}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.625rem] text-canvas/60 lg:text-wine">
                  Réservations
                </dt>
                <dd className="mt-1.5">
                  <a
                    href={`tel:${CONTACT.phoneDial}`}
                    className="navlink text-canvas/85 lg:text-ink-soft"
                  >
                    {CONTACT.phoneDisplay}
                  </a>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={140} className="hidden lg:block">
          <AccordionGallery
            items={[
              {
                image: PHOTO,
                alt: PHOTO_ALT,
                label: "La terrasse",
                caption: "Une heure après le coucher du soleil.",
              },
            ]}
            ariaLabel="Le NUBI de nuit"
            breathe
            priority
            sizes="(max-width: 1023px) 92vw, 46vw"
            height={620}
            mobileHeight={400}
            overlayColor="var(--veil-photo)"
          />
        </Reveal>
      </div>

      {/* Le grain photographique, au seuil où il ne salit pas le blanc : il
        * donne du relief à l'écran d'entrée sans toucher aux interactions. */}
      <span
        aria-hidden="true"
        className="grain pointer-events-none absolute inset-0 opacity-[0.03]"
      />
    </section>
  );
}
