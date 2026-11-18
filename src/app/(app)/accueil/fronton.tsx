"use client";

import { NUBI_IMAGES } from "@/lib/nubi/images";
import { NUBI_VIDEO_HERO, NUBI_VIDEO_HERO_AFFICHE } from "@/lib/nubi/media";
import { Cta } from "../components/nubi-ui";
import { Vagues } from "@/components/vagues";
import { Photo } from "@/components/photo";
import { PAGE } from "./commun";
import { AuProgramme } from "./programme";

/* ---------- 1. Le film ---------- */

export function Fronton() {
  return (
    <section data-nubi-chrome="fronton" className="nubi-fronton-blanc nubi-nuit relative min-h-dvh overflow-hidden text-ivoire">

      <div
        aria-hidden="true"
        className="absolute inset-0"
      >
        <Photo
          src={NUBI_VIDEO_HERO_AFFICHE}
          alt="Le NUBI de nuit, lumières et convives sur la terrasse"
          className="absolute inset-0 h-full w-full object-cover"
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        {NUBI_VIDEO_HERO ? (
          <video
            className="absolute inset-0 h-full w-full object-cover object-[54%_46%] md:object-center"
            poster={NUBI_VIDEO_HERO_AFFICHE}
            muted
            autoPlay
            loop
            playsInline
            tabIndex={-1}
            disablePictureInPicture
          >
            <source src={NUBI_VIDEO_HERO} type="video/mp4" />
          </video>
        ) : null}
        <div className="absolute inset-0 bg-[rgb(10_8_16/0.18)]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-brun-fonce md:h-56"
      />

      <div className={`mx-auto w-full max-w-[1400px] px-3 md:px-12 relative z-10 flex min-h-dvh flex-col items-center justify-center pb-20 pt-24 text-center md:pb-24 md:pt-[120px]`}>

        <span className="text-[12px] uppercase tracking-[0.35em] text-ivoire/70">
          Cotonou · Route des Pêches · Bénin
        </span>
        <h1 className="my-10 flex w-full items-center justify-center md:my-12">
          <Photo
            src="/logo.svg"
            alt="NUBI"
            className="h-[clamp(96px,18vw,208px)] w-auto shrink-0 [filter:var(--nubi-marque,none)]"
            width={336}
            height={146}
          />
        </h1>
        <p className="max-w-xl text-lg leading-8 text-ivoire/70 md:text-xl">
          Mixologie créative, tapas et grillades, dans une ambiance unique.
        </p>
        <div className="mt-12 flex w-full max-w-xl max-sm:flex-row max-sm:!gap-3 max-sm:px-2 flex-col justify-center gap-4 sm:flex-row md:mt-14">
          <Cta href="/book" variant="pleine" size="lg" className="max-sm:!w-auto max-sm:flex-1 max-sm:!px-0.5 max-sm:!text-[12px] max-sm:!tracking-[0.04em] max-sm:[&>svg]:hidden max-sm:!whitespace-normal whitespace-nowrap">
            Réserver une table
          </Cta>
          <Cta href="/carte" variant="outline" size="lg" className="max-sm:!w-auto max-sm:flex-1 max-sm:!px-0.5 max-sm:!text-[12px] max-sm:!tracking-[0.04em] max-sm:[&>svg]:hidden">
            Voir la carte
          </Cta>
        </div>
      </div>
    </section>
  );
}

export function Introduction() {
  return (
    <section aria-label="Le NUBI" className="relative z-10 pb-4 pt-32 md:pt-44">
      <Vagues className="pointer-events-none absolute inset-x-0 top-0 h-[100px] w-full md:h-[140px]" />
      <div className={`${PAGE} flex flex-col items-center text-center`}>
        <p className="text-[13px] uppercase tracking-[0.3em] text-or">Le NUBI</p>
        <h2 className="mt-5 max-w-4xl font-revolve uppercase leading-[0.95] text-ivoire">
          Le rendez-vous de Togbin, <span className="text-or">tous les soirs.</span>
        </h2>
        <AuProgramme />
      </div>
    </section>
  );
}

/* 2. Une soirée en trois temps */

export const TEMPS = [
  {
    heure: "01",
    titre: "Le couchant",
    texte:
      "On arrive pour l'apéritif, sur la terrasse. Cocktails de la maison, musique douce, la lumière qui tombe sur la terrasse.",
    image: NUBI_IMAGES.terrasseVueMer,
    href: "/terrasse",
    lien: "Voir la terrasse",
  },
  {
    heure: "02",
    titre: "Le dîner",
    texte:
      "La table se dresse sous les cabanes. Assiettes à partager, pizzas, grillades, et le temps de rester.",
    image: NUBI_IMAGES.terrassePizzaWeekend,
    href: "/carte",
    lien: "Voir la carte",
  },
  {
    heure: "03",
    titre: "La nuit",
    texte:
      "Les néons prennent le relais, la musique monte. Un dernier verre, ou la nuit entière.",
    image: NUBI_IMAGES.neonViolet,
    href: "/club",
    lien: "La nuit au NUBI",
  },
];
