import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Subpage from "./Subpage";
import SubpageHero from "./SubpageHero";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";
import Reveal from "./Reveal";
import Bouton from "./ui/Bouton";
import AccordionGallery from "./ui/AccordionGallery";
import PhotoBand from "./PhotoBand";
import PhotoSplit from "./PhotoSplit";
import MomentGrid from "./MomentGrid";
import CartePreview from "./CartePreview";
import ReserveBand from "./ReserveBand";
import { SPACES, type Space } from "@/lib/content";
import { ESPACES } from "@/lib/maison";
import { UNIVERS } from "@/lib/univers";

/* =========================================================
   LA PAGE D'UN UNIVERS

   Trois pages, un seul gabarit : hero, esprit et ses trois moments,
   bande photo, extrait de carte, galerie, suite, bandeau. Ce qui change
   tient dans src/lib/univers.ts et src/lib/maison.ts, pas dans le JSX —
   c'est ce qui garde les trois pages au même rythme.

   Le drapeau `sobre` d'un univers retire deux choses et rien d'autre : les
   paragraphes du récit, qui doublent le chapeau, et le bloc « la suite ».
   La page tenue reste donc hero, une phrase, trois moments, une bande
   photo, quatre fiches à commander, la galerie, le bandeau.

   Le récit de l'espace (ses paragraphes et ses trois moments) vient de
   maison.ts : la page le reprend en entier, là où /about n'en montre
   qu'une ligne. Le premier paragraphe est écarté quand il répète déjà le
   chapeau du hero.
========================================================= */

export default function UniversPage({ slug }: { slug: Space["slug"] }) {
  const univers = UNIVERS[slug];
  const space = SPACES.find((item) => item.slug === slug);
  const maison = ESPACES[slug];

  const amorce = univers.hero.lede.replace(/\.$/, "");
  const paragraphes = maison.paragraphs.filter((paragraphe) => !paragraphe.startsWith(amorce));

  return (
    <Subpage>
      <SubpageHero
        eyebrow={univers.hero.eyebrow}
        title={univers.hero.title}
        lede={univers.hero.lede}
        image={univers.hero.image}
        alt={univers.hero.alt}
        imagePosition={univers.hero.position}
        display={univers.hero.display}
      >
        {space?.status === "soon" && (
          <span className="rounded-[4px] border border-[var(--color-wine-soft)] px-2 py-1 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-canvas">
            Bientôt
          </span>
        )}
        <Bouton href={univers.hero.primary.href} taille="md"
          fond="sombre">
          {univers.hero.primary.label}
        </Bouton>
        <Bouton
          href={univers.hero.secondary.href}
          taille="md"
          variante="nue"
          fond="sombre">
          {univers.hero.secondary.label}
        </Bouton>
      </SubpageHero>

      {/* 01 — l'esprit de l'univers, puis ses trois moments */}
      <Section
        id="esprit"
        heading={
          <SectionHeading
            eyebrow={univers.esprit.eyebrow}
            title={univers.esprit.title}
            lede={univers.esprit.lede}
            display={univers.esprit.display}
          />
        }
      >
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <p className="text-[1.0625rem] leading-relaxed">{univers.kicker}</p>
          </Reveal>
          {!univers.sobre && (
            <div className="space-y-4 leading-relaxed text-ink-soft">
              {paragraphes.map((paragraphe, index) => (
                <Reveal key={paragraphe} delay={80 + index * 70}>
                  <p className="text-[0.9375rem]">{paragraphe}</p>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        <div className="mt-14 border-t border-[var(--color-line)] pt-12">
          <Reveal>
            <p className="eyebrow">{maison.detail.eyebrow}</p>
          </Reveal>
          <Reveal delay={70}>
            <h3 className="mt-3 text-[1.5rem]">{maison.detail.title}</h3>
          </Reveal>

          <div className="mt-9">
            <MomentGrid items={maison.detail.items} />
          </div>
        </div>
      </Section>

      {/* 02 — la bande photo : l'atmosphère, sans autre texte qu'une phrase */}
      <PhotoBand
        eyebrow={univers.bande.eyebrow}
        title={univers.bande.title}
        lede={univers.bande.lede}
        image={univers.bande.image}
        alt={univers.bande.alt}
        position={univers.bande.position}
        display={univers.bande.display}
      />

      {/* 03 — ce qui se commande dans cet univers */}
      <Section
        id="carte"
        heading={
          <SectionHeading
            eyebrow={univers.carte.eyebrow}
            title={univers.carte.title}
            lede={univers.carte.lede}
            display={univers.carte.display}
          />
        }
        aside={
          /* « Voir toute la carte » mène dehors, à la carte complète.
             L'étiquette est en or sur la page tenue — c'est sa couleur —
             et le gris reste sous la main : la maison ne fait pas exception. */
          <Link
            href={univers.carte.more.href}
            target={univers.carte.more.href.startsWith("http") ? "_blank" : undefined}
            rel={
              univers.carte.more.href.startsWith("http") ? "noopener noreferrer" : undefined
            }
            className="group inline-flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.16em] transition-colors duration-300"
          >
            <span
              className={`border-b border-transparent pb-0.5 transition-colors duration-300 group-hover:border-gris group-hover:text-gris ${
                univers.sobre ? "text-or" : "text-ink"
              }`}
            >
              {univers.carte.more.label}
            </span>
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        }
      >
        <CartePreview keys={univers.carte.keys} />
      </Section>

      {/* 04 — la galerie de l'univers */}
      <Section
        id="galerie"
        heading={
          <SectionHeading
            eyebrow={univers.galerie.eyebrow}
            title={univers.galerie.title}
            lede={univers.galerie.lede}
            display={univers.galerie.display}
          />
        }
      >
        <AccordionGallery
          items={univers.galerie.items}
          ariaLabel={`Galerie — ${univers.navLabel}`}
          height={440}
          mobileHeight={400}
          expandRatio={0.46}
          gap={8}
          overlayColor="var(--veil-photo)"
          /* Sur la page tenue, le numéro de panneau prend le laiton clair —
             la couleur de l'étiquette — et non la brume violette : l'or tient
             la page, le violet reste au premier appel. `or-clair` et non
             `or` : posé sur le voile d'une photo, le laiton mesuré tombe à
             2:1, sa sœur de nuit à 7,94:1. */
          accentColor={univers.sobre ? "var(--color-or-clair)" : "var(--color-brand-soft)"}
          parallax={26}
          duration={0.6}
          sizes="(max-width: 767px) 87vw, 40vw"
        />
      </Section>

      {/* 05 — la suite, vers l'univers voisin ou vers l'accueil. La page
          tenue s'arrête à sa galerie : elle n'a rien à ajouter avant le
          bandeau, et le bandeau est déjà la porte de sortie. */}
      {!univers.sobre && (
        <Section id="suite">
          <PhotoSplit
            eyebrow={univers.suite.eyebrow}
            title={univers.suite.title}
            lede={univers.suite.lede}
            image={univers.suite.image}
            alt={univers.suite.alt}
            position={univers.suite.position}
            link={univers.suite.link}
            display={univers.suite.display}
          />
        </Section>
      )}

      <ReserveBand
        title={univers.bandeau.title}
        lede={univers.bandeau.lede}
        primary={univers.bandeau.primary}
        secondary={univers.bandeau.secondary}
      />
    </Subpage>
  );
}
