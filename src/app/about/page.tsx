import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import ReserveBand from "@/components/ReserveBand";
import Section from "@/components/ui/Section";
import Reveal from "@/components/Reveal";
import Bouton from "@/components/ui/Bouton";
import { CONTACT, HOURS, NUBI } from "@/lib/content";
import { CULTURE, LIEU, MANIFESTE, PRINCIPES } from "@/lib/maison";

export const metadata: Metadata = {
  title: "À propos — NUBI",
  description:
    "NUBI est un lieu pensé autour de la cuisine, de la musique, du design et de la rencontre, à Togbin sur la Route des Pêches, à Cotonou.",
};

/* =========================================================
   À PROPOS — la page de nubi, rendue de jour

   Sept moments, dans l'ordre de la source : la façade, l'esprit en
   deux colonnes, les trois principes en mosaïque bord à bord, la
   culture en diptyque, le lieu en pleine page sombre, la bande de lien
   vers la une, et le bandeau de réservation.

   Ce que la page gardait de plus — le détail des trois espaces — n'est
   pas perdu : il vit sur la page de chaque univers, et les trois
   univers sont déjà posés en tuiles sur la carte et dans l'entête.

   La page est blanche de bout en bout, avec une seule entorse sombre :
   « Le lieu ». C'est le geste de nubi, et c'est le seul moment fort de
   la page — les halos de couleur n'y ont rien à faire.
========================================================= */

export default function AProposPage() {
  return (
    <Subpage>
      <SubpageHero
        eyebrow="NUBI · À propos"
        title="Un lieu. Une culture."
        lede="À Cotonou, sur la Route des Pêches, NUBI est un lieu pensé autour de la cuisine, de la musique, du design et de la rencontre. Une expérience cohérente, de l’assiette à l’atmosphère."
        image="/images/facade-nuit-large.webp"
        alt="La façade du NUBI illuminée, la nuit"
        meta={[
          { label: "Adresse", valeur: CONTACT.addressLine },
          { label: "Chez NUBI", valeur: NUBI.baseline },
          { label: "Service", valeur: `${HOURS[0].days} · ${HOURS[0].time}` },
        ]}
      >
        <Bouton href="/book" taille="md"
          fond="sombre">
          Réserver une table
        </Bouton>
        <Bouton href="/carte" taille="md" variante="nue"
          fond="sombre">
          Voir la carte
        </Bouton>
      </SubpageHero>

      {/* ---------- 01 / L'esprit, en deux colonnes ----------
          La phrase longue tient la colonne de gauche, les deux paragraphes
          se calent en bas de la droite : la page se lit comme une
          conversation, pas comme un bon de commande. */}
      <Section id="esprit">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="text-center lg:col-span-7 lg:text-left">
            <Reveal>
              <p className="eyebrow">{MANIFESTE.eyebrow}</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="mt-8 text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.06]">
                {MANIFESTE.title}
              </h2>
            </Reveal>
          </div>

          <div className="flex items-end lg:col-span-5">
            <div className="space-y-6 leading-relaxed text-ink-soft">
              {MANIFESTE.paragraphs.map((paragraphe, index) => (
                <Reveal key={paragraphe} delay={140 + index * 70}>
                  <p className="text-[0.9375rem]">{paragraphe}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- La mosaïque des trois principes ----------
          Bord à bord, comme sur nubi : la page reprend son souffle après la
          colonne de texte. Chaque cadre déclare son fond d'encre — c'est ce
          qui rend le crème lisible, la page autour étant écrite à l'encre. */}
      <section aria-label="Les trois principes de NUBI" className="border-y border-[var(--color-line)]">
        <div className="grid md:grid-cols-3">
          {PRINCIPES.map((principe, index) => (
            <Reveal key={principe.title} className="relative">
              <div className="argent group relative min-h-[460px] overflow-hidden bg-ink md:min-h-[560px]">
                <Image
                  src={principe.image}
                  alt={principe.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, 33vw"
                  className="object-cover opacity-85 saturate-[0.9] transition-all duration-1000 ease-[var(--ease-nubi)] group-hover:scale-105 group-hover:opacity-100 group-hover:saturate-100"
                />

                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(0deg, var(--color-nuit) 8%, var(--veil-3) 45%, var(--veil-1) 100%)",
                  }}
                />

                <div className="relative flex min-h-[460px] flex-col justify-between p-7 md:min-h-[560px] md:p-9">
                  <span className="text-[0.625rem] tracking-[0.25em] text-canvas/60 tabular-nums">
                    [{String(index + 1).padStart(2, "0")}]
                  </span>

                  <div>
                    {/* Les trois mots sont des titres, pas des rubriques :
                        ils prennent la face d'affichage, et sa graisse
                        unique — h3 hérite de Poppins semigras. */}
                    <h3 className="face-display text-[clamp(2rem,3.2vw,3rem)] font-normal leading-[0.98] text-canvas">
                      {principe.title}
                    </h3>
                    <p className="mt-5 max-w-sm text-sm leading-relaxed text-canvas/70">
                      {principe.text}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- 02 / Une culture vivante ---------- */}
      <Section id="cuisine">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="argent relative aspect-[4/5] w-full overflow-hidden bg-ink">
              <Image
                src="/images/bar-comptoir-service.webp"
                alt="Le comptoir du NUBI pendant le service"
                fill
                sizes="(max-width: 1023px) 88vw, 44vw"
                className="object-cover saturate-[0.9] transition-transform duration-1000 ease-[var(--ease-nubi)] hover:scale-105"
              />

              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(0deg, var(--veil-5) 0%, transparent 45%)",
                }}
              />

              <span className="absolute bottom-6 left-6 text-[0.625rem] uppercase tracking-[0.25em] text-canvas/70">
                {CONTACT.district} · {CONTACT.street}
              </span>
            </div>
          </Reveal>

          {/* Le titre se centre en portrait, la prose reste à gauche. */}
          <div className="text-center lg:text-left">
            <Reveal>
              <p className="eyebrow">{CULTURE.eyebrow}</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="mt-8 text-[clamp(2.2rem,5.4vw,4rem)] leading-[1.02]">
                {CULTURE.title}
              </h2>
            </Reveal>

            <div className="mt-9 space-y-5 text-left text-[0.9375rem] leading-relaxed text-ink-soft">
              {CULTURE.paragraphs.map((paragraphe, index) => (
                <Reveal key={paragraphe} delay={150 + index * 70}>
                  <p>{paragraphe}</p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={280}>
              <Link
                href="/carte"
                className="navlink mt-10 inline-block text-sm font-medium text-ink"
              >
                Découvrir la carte
              </Link>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* ---------- Le lieu, en pleine page sombre ----------
          Le seul fond dur de la page, comme sur nubi : la photo de la
          façade, l'encre dessus, et à droite l'adresse avec les heures —
          les mêmes qu'au pied de page, jamais resaisées. */}
      <section className="relative isolate min-h-[85vh] overflow-hidden border-t border-[var(--color-line)] bg-ink">
        <div className="argent absolute inset-0" aria-hidden="true">
          <Image
            src="/images/terrasse-facade-jour.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover saturate-[0.8] brightness-[0.72]"
          />
        </div>

        {/* Deux voiles, pas un : la nappe pleine tient l'heure et l'adresse
            à droite, où la façade est claire, et le dégradé porte le titre à
            gauche. Un dégradé seul laissait le tableau des heures sur du
            béton blanc. */}
        <span
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background: "var(--veil-3)",
          }}
        />

        <span
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(90deg, var(--color-nuit) 4%, var(--veil-4) 52%, var(--veil-2) 100%)",
          }}
        />

        <div className="shell relative z-10 flex min-h-[85vh] flex-col justify-end py-24">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="text-center lg:col-span-6 lg:text-left">
              <Reveal>
                <p className="eyebrow text-canvas/70">{LIEU.eyebrow}</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="mt-8 text-[clamp(2.2rem,5.6vw,4.2rem)] leading-[1.02] text-canvas">
                  {LIEU.title}
                  <br />
                  <span className="text-lueur">{LIEU.accent}</span>
                </h2>
              </Reveal>
              <Reveal delay={150}>
                <p className="mx-auto mt-8 max-w-md text-[0.9375rem] leading-relaxed text-canvas/70 lg:mx-0">
                  {LIEU.lead}
                </p>
              </Reveal>
              <Reveal delay={220}>
                <Link
                  href="/contact"
                  className="mt-10 inline-flex items-center gap-3 border-b border-canvas/25 pb-1 text-sm text-canvas transition-colors duration-300 hover:border-wine-soft hover:text-wine-soft"
                >
                  Nous trouver
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </Reveal>
            </div>

            <div className="lg:col-span-5 lg:col-start-8 lg:pt-20">
              <Reveal delay={120}>
                <div className="border-t border-canvas/15 pt-6">
                  <div className="flex items-start gap-4">
                    <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-wine-soft" />
                    <p className="text-[0.9375rem] leading-relaxed text-canvas">
                      {CONTACT.street}, {CONTACT.district}
                      <br />
                      <span className="text-canvas/60">
                        {CONTACT.city}, {CONTACT.country}
                      </span>
                    </p>
                  </div>

                  <dl className="mt-8 divide-y divide-canvas/10 border-y border-canvas/10">
                    {HOURS.map((slot) => (
                      <div
                        key={slot.days}
                        className="flex items-center justify-between gap-6 py-3.5 text-[0.625rem] uppercase tracking-[0.2em]"
                      >
                        <dt className="text-canvas/55">{slot.days}</dt>
                        <dd className={slot.time === "Fermé" ? "text-canvas/45" : "text-canvas"}>
                          {slot.time}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- La bande de lien, vers la une ---------- */}
      <section className="border-b border-[var(--color-line)] bg-surface">
        <div className="shell">
          <Link href="/blog" className="group flex items-center justify-between gap-8 py-10">
            <span>
              <span className="eyebrow block">Découvrez</span>
              <span className="mt-3 block text-[clamp(1.6rem,3vw,2.4rem)] leading-tight text-ink">
                Les soirées du NUBI
              </span>
            </span>

            <span className="flex size-12 shrink-0 items-center justify-center border border-[var(--color-line-strong)] text-ink-soft transition-all duration-500 group-hover:border-brand group-hover:bg-brand group-hover:text-canvas">
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </Link>
        </div>
      </section>

      <ReserveBand
        title="Venez vivre l’expérience."
        lede="Une table, un verre, une soirée ou simplement l’envie de découvrir NUBI."
      />
    </Subpage>
  );
}
