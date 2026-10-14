import type { Metadata } from "next";
import Image from "next/image";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import ReserveBand from "@/components/ReserveBand";
import { DISPATCHES } from "@/lib/actualites";
import { calendarDate } from "@/lib/format";

/* =========================================================
   À LA UNE

   Ce qui bouge au NUBI, écrit à la main et dans l'ordre du plus
   récent. La première dépêche se lit entière, photo en face ; les
   autres tiennent sur une ligne et se déroulent sur place, parce
   qu'une nouvelle du lieu ne mérite pas une route à elle seule.
========================================================= */

export const metadata: Metadata = {
  title: "À la une",
  description:
    "Les nouvelles du NUBI à Cotonou : les jours d'ouverture, les recettes qui entrent à la carte, la programmation des soirées et les travaux du lieu.",
};

/* Ordre lu à la lecture du module : la page doit rester rejouable à
   l'identique, et la plus récente se retrouve toujours en tête. */
const PAR_DATE = [...DISPATCHES].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
);

const [premiere, ...suite] = PAR_DATE;

export default function BlogPage() {
  return (
    <Subpage>
      <SubpageHero
        breadcrumb="À la une"
        eyebrow="NUBI · À la une"
        title="Ce qui bouge au lieu."
        lede="Les jours d'ouverture, les recettes qui entrent à la carte, l'heure des soirées, les travaux du lieu. Écrit ici, à la main, dans l'ordre du plus récent."
        image="/images/soiree-bar-hote.webp"
        alt="Une soirée au bar du NUBI"
      />

      {/* La dépêche du jour, développée */}
      <Section
        heading={
          <SectionHeading
            eyebrow="01 / La une"
            title={premiere.title}
            lede={premiere.lede}
          />
        }
        aside={`${calendarDate(premiere.date)} · ${premiere.kicker}`}
      >
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="argent relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)]">
              <Image
                src={premiere.image}
                alt={premiere.alt}
                fill
                priority
                sizes="(max-width: 1023px) 87vw, 38vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <div>
            {premiere.body.map((paragraphe, index) => (
              <Reveal key={index} delay={index * 70}>
                <p
                  className={
                    index === 0
                      ? "text-[1.0625rem] leading-relaxed text-ink"
                      : "mt-6 leading-relaxed text-ink-soft"
                  }
                >
                  {paragraphe}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* Les dépêches d'avant, une ligne chacune */}
      <Section
        heading={
          <SectionHeading
            eyebrow={`02 / Les ${suite.length} dépêches d'avant`}
            title="Déjà paru."
            lede="Chaque ligne se déroule sur la page. Rien ne part sur une fiche séparée : une nouvelle du lieu se lit en une minute."
          />
        }
      >
        <div>
          {suite.map((dispatch) => (
            <details key={dispatch.title} className="fiche border-t border-[var(--color-line)] py-6">
              <summary className="flex items-start gap-5 sm:gap-8">
                <span className="argent relative hidden h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-control)] sm:block">
                  <Image
                    src={dispatch.image}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="eyebrow block text-[0.625rem]">
                    {calendarDate(dispatch.date)} · {dispatch.kicker}
                  </span>
                  <span className="fiche-nom mt-2 block text-[1.1875rem] leading-snug">
                    {dispatch.title}
                  </span>
                  <span className="mt-1.5 block max-w-xl text-sm leading-relaxed text-ink-soft">
                    {dispatch.lede}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="fiche-signe shrink-0 pt-1 text-[1.1rem] leading-none text-wine"
                />
              </summary>

              <div className="mt-5 max-w-2xl space-y-5 pl-0 text-sm leading-relaxed text-ink-soft sm:pl-[108px]">
                {dispatch.body.map((paragraphe, index) => (
                  <p key={index}>{paragraphe}</p>
                ))}
                <p className="italic text-[0.8125rem]">{dispatch.alt}</p>
              </div>
            </details>
          ))}
        </div>
      </Section>

      <ReserveBand />
    </Subpage>
  );
}
