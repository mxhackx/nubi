"use client";

import Link from "next/link";
import Image from "next/image";
import back from "@/../public/Copie de IMG_3155.JPG (1).jpeg";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Clock3,
  Sparkles,
  Users,
  Utensils,
  Wine,
} from "lucide-react";

/* =========================================================
   DATA
========================================================= */

const events = [
  {
    date: "20",
    month: "SEPT.",
    title: "NUBI Sunset",
    description:
      "Le coucher du soleil, quelques verres et la bonne ambiance pour commencer la soirée.",
    category: "Sunset",
    time: "17h00 — 23h00",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1400&q=90",
  },
  {
    date: "27",
    month: "SEPT.",
    title: "Live Session",
    description:
      "De la musique live, de bons plats et une soirée qui prend naturellement son rythme.",
    category: "Musique",
    time: "19h00 — 00h00",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=90",
  },
  {
    date: "04",
    month: "OCT.",
    title: "NUBI Nights",
    description:
      "On vient pour dîner. On reste pour l'ambiance. Vous connaissez la suite.",
    category: "Nightlife",
    time: "18h00 — 00h00",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=90",
  },
];

const gallery = [
  {
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=90",
    alt: "Espace intérieur NUBI",
    className: "md:col-span-2 md:row-span-2",
  },
  {
    image:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1000&q=90",
    alt: "Table et cuisine",
    className: "",
  },
  {
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1000&q=90",
    alt: "Ambiance musicale",
    className: "",
  },
  {
    image:
      "https://images.unsplash.com/photo-1771837602933-c1cc6293702b?auto=format&fit=crop&w=1400&q=90",
    alt: "Moment partagé chez NUBI",
    className: "md:col-span-2",
  },
];

/* =========================================================
   HERO
========================================================= */

function Hero() {
  return (
    <section className="relative min-h-[760px] overflow-hidden bg-neutral-950 text-white md:min-h-screen">
      {/* Background */}
      <Image
        src={back}
        alt="NUBI Bar & Restaurant"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      {/* Overlays */}
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/15 to-black/70" />

      {/* Content */}
      <div className="relative z-10 flex min-h-[760px] items-end px-6 pb-10 pt-32 md:min-h-screen md:px-10 md:pb-14">
        <div className="mx-auto w-full max-w-7xl">
          <div className="max-w-4xl">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-8 bg-white/60" />

              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/70">
                Restaurant · Bar · Événements
              </p>
            </div>

            <h1 className="text-5xl font-semibold leading-[0.86] tracking-[-0.07em] sm:text-7xl md:text-8xl lg:text-[7.5rem]">
              Une expérience
              <br />
              <span className="font-normal italic text-white/85">
                unique à Cotonou.
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              <span className="font-revolve">NUBI</span>, c'est bien plus
              qu'un restaurant. C'est un lieu de vie, entre bonne cuisine,
              cocktails, musique et moments partagés.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/book"
                className="group flex items-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-semibold text-neutral-950 shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                Réserver une table
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/menu"
                className="group flex items-center gap-3 rounded-full border border-white/25 bg-black/20 px-6 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/10"
              >
                Découvrir le menu
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="mt-16 flex flex-col justify-between gap-5 border-t border-white/20 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs uppercase tracking-[0.25em] text-white/50">
              Cotonou · Route des Pêches · Cotonou
            </p>

            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/50">
              Découvrir <span className="font-revolve">NUBI</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   INTRO
========================================================= */

function Intro() {
  return (
    <section className="border-t border-neutral-200 bg-white px-6 py-20 md:px-10 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">
            Bienvenue chez <span className="font-revolve">NUBI</span>
          </p>

          <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[0.95] tracking-[-.06em] sm:text-6xl">
            Le goût des
            <br />
            <span className="font-normal italic">belles soirées.</span>
          </h2>

          <p className="mt-7 max-w-lg text-base leading-7 text-neutral-500">
            Situé à Cotonou, sur la Route des Pêches,{" "}
            <span className="font-revolve">NUBI</span> est un bar-restaurant
            où la cuisine, les cocktails et la musique se rencontrent pour
            créer des moments qui restent.
          </p>

          <Link
            href="/about"
            className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold"
          >
            En savoir plus
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
          <Image
            src="https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1200&q=90"
            alt="Cocktail NUBI"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />

          <div className="absolute bottom-5 left-5">
            <span className="rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
              <span className="font-revolve">NUBI</span> · Cotonou
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   EXPERIENCE
========================================================= */

function Experience() {
  const items = [
    {
      icon: Sparkles,
      number: "01",
      title: "Une ambiance",
      text: "Une atmosphère chaleureuse, des lumières soignées et un lieu qui change naturellement au fil de la soirée.",
    },
    {
      icon: Users,
      number: "02",
      title: "Des rencontres",
      text: "Des tables, des événements et des moments pensés pour partager avec les bonnes personnes.",
    },
    {
      icon: CalendarDays,
      number: "03",
      title: "Des rendez-vous",
      text: (
        <>
          Des soirées et expériences régulières pour toujours avoir une
          nouvelle raison de revenir chez{" "}
          <span className="font-revolve">NUBI</span>.
        </>
      ),
    },
  ];

  return (
    <section className="bg-neutral-50 px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">
            L&apos;expérience
          </p>

          <h2 className="mt-5 text-4xl font-semibold leading-[.95] tracking-[-.06em] sm:text-6xl">
            Plus qu&apos;un restaurant.
            <br />
            <span className="font-normal italic">Un lieu de vie.</span>
          </h2>
        </div>

        <div className="mt-16 border-t border-neutral-200">
          {items.map(({ icon: Icon, number, title, text }) => (
            <article
              key={number}
              className="grid gap-6 border-b border-neutral-200 py-9 md:grid-cols-[70px_70px_220px_1fr_auto] md:items-center md:gap-8"
            >
              <span className="text-xs font-bold text-neutral-400">
                {number}
              </span>

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
                <Icon className="h-5 w-5" strokeWidth={1.5} />
              </div>

              <h3 className="text-xl font-semibold tracking-[-.03em]">
                {title}
              </h3>

              <p className="max-w-2xl text-sm leading-6 text-neutral-500">
                {text}
              </p>

              <ArrowUpRight className="hidden h-5 w-5 text-neutral-300 md:block" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   MENU
========================================================= */

function MenuSection() {
  const categories = [
    {
      icon: Utensils,
      title: "La cuisine",
      text: "Des assiettes généreuses, pensées pour être découvertes et partagées.",
      image:
        "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=90",
    },
    {
      icon: Wine,
      title: "Cocktails",
      text: "Des créations fraîches et travaillées pour accompagner votre soirée.",
      image:
        "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=90",
    },
    {
      icon: Sparkles,
      title: "Boissons",
      text: "Une sélection pour toutes les envies, du premier verre au dernier.",
      image:
        "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=90",
    },
  ];

  return (
    <section className="bg-neutral-950 px-6 py-20 text-white md:px-10 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.3em] text-white/40">
              Notre carte
            </p>

            <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[.95] tracking-[-.06em] sm:text-6xl">
              Saveurs &
              <br />
              <span className="font-normal italic text-white/60">
                convivialité.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-sm leading-6 text-white/50">
              Découvrez l'univers <span className="font-revolve">NUBI</span>{" "}
              à travers notre cuisine, nos cocktails et notre sélection de
              boissons.
            </p>
          </div>

          <Link
            href="/menu"
            className="group flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-neutral-950 transition-all duration-300 hover:-translate-y-1"
          >
            Voir la carte
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {categories.map(({ icon: Icon, title, text, image }) => (
            <Link
              key={title}
              href="/menu"
              className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
            >
              <div className="relative h-64 overflow-hidden">
                <Image
                  src={image}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-100"
                />

                <div className="absolute inset-0 bg-black/20" />
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10">
                      <Icon className="h-4 w-4" />
                    </div>

                    <h3 className="text-lg font-semibold">{title}</h3>
                  </div>

                  <ArrowUpRight className="h-4 w-4 text-white/30 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white" />
                </div>

                <p className="mt-4 text-sm leading-6 text-white/45">
                  {text}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   EVENTS
========================================================= */

function Events() {
  return (
    <section className="bg-white px-6 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">
              L&apos;agenda <span className="font-revolve">NUBI</span>
            </p>

            <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[.95] tracking-[-.06em] sm:text-6xl">
              Les prochains
              <br />
              <span className="font-normal italic">rendez-vous.</span>
            </h2>
          </div>

          <Link
            href="/events"
            className="group hidden items-center gap-2 text-sm font-semibold sm:flex"
          >
            Tous les événements
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {events.map((event) => (
            <Link
              href="/events"
              key={event.title}
              className="group overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-60 overflow-hidden">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute left-4 top-4 flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-white text-neutral-950 shadow-lg">
                  <span className="text-xl font-semibold leading-none">
                    {event.date}
                  </span>

                  <span className="mt-1 text-[9px] font-bold tracking-[.15em]">
                    {event.month}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 rounded-full bg-black/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.2em] text-white backdrop-blur-md">
                  {event.category}
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-xl font-semibold tracking-[-.03em]">
                    {event.title.startsWith("NUBI ") ? (
                      <>
                        <span className="font-revolve">NUBI</span>
                        {event.title.slice(4)}
                      </>
                    ) : (
                      event.title
                    )}
                  </h3>

                  <ArrowUpRight className="h-5 w-5 shrink-0 text-neutral-400 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-neutral-950" />
                </div>

                <p className="mt-3 text-sm leading-6 text-neutral-500">
                  {event.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs font-medium text-neutral-400">
                  <Clock3 className="h-3.5 w-3.5" />
                  {event.time}
                </div>
              </div>
            </Link>
          ))}
        </div>

        <Link
          href="/events"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold sm:hidden"
        >
          Tous les événements
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

/* =========================================================
   GALERIE
========================================================= */

function Gallery() {
  return (
    <section className="bg-neutral-950 px-6 py-20 text-white md:px-10 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.3em] text-white/40">
              <span className="font-revolve">NUBI</span> en images
            </p>

            <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[.95] tracking-[-.06em] sm:text-6xl">
              Quelques moments
              <br />
              <span className="font-normal italic text-white/60">
                à partager.
              </span>
            </h2>
          </div>

          <Link
            href="/gallery"
            className="group flex w-fit items-center gap-2 text-sm font-semibold"
          >
            Voir la galerie
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-14 grid auto-rows-[220px] grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[230px] md:grid-cols-4">
          {gallery.map((item, index) => (
            <div
              key={index}
              className={`group relative overflow-hidden rounded-2xl ${item.className}`}
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover opacity-85 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
              />

              <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-transparent" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   INFOS / LOCATION
========================================================= */

function PracticalInfo() {
  return (
    <section className="bg-neutral-50 px-6 py-20 md:px-10 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.2fr_.8fr]">
        <div className="relative min-h-[440px] overflow-hidden rounded-[2rem]">
          <Image
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=90"
            alt="NUBI à Cotonou"
            fill
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

          <div className="absolute bottom-6 left-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[.25em] text-white/70">
              Nous trouver
            </p>

            <p className="mt-2 text-3xl font-semibold tracking-[-.04em]">
              Cotonou, Cotonou
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">
            Infos pratiques
          </p>

          <h2 className="mt-5 text-4xl font-semibold leading-[.95] tracking-[-.055em] sm:text-5xl">
            On vous garde
            <br />
            <span className="font-normal italic">une place.</span>
          </h2>

          <div className="mt-10 space-y-7">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                <MapPin className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-semibold">Adresse</p>

                <p className="mt-1 text-sm leading-6 text-neutral-500">
                  Cotonou · Route des Pêches
                  <br />
                  Cotonou, Bénin
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                <Clock3 className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-semibold">Horaires</p>

                <p className="mt-1 text-sm leading-6 text-neutral-500">
                  Selon les jours et les événements.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                <CalendarDays className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-semibold">Événements</p>

                <p className="mt-1 text-sm leading-6 text-neutral-500">
                  Consultez l&apos;agenda pour découvrir les prochains
                  rendez-vous.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/book"
            className="group mt-9 flex w-fit items-center gap-2 rounded-full bg-neutral-950 px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1"
          >
            Réserver une table
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   FINAL CTA
========================================================= */

function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-neutral-950 px-6 py-24 text-white md:px-10 md:py-32">
      <Image
        src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1800&q=85"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-20"
      />

      <div className="absolute inset-0 bg-black/70" />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col justify-between gap-10 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/40">
            Votre prochaine sortie
          </p>

          <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[.9] tracking-[-.06em] sm:text-7xl">
            On se retrouve
            <br />
            <span className="font-normal italic text-white/60">
              chez <span className="font-revolve">NUBI</span>.
            </span>
          </h2>

          <p className="mt-7 max-w-lg text-sm leading-6 text-white/45">
            Une table, un événement, un dîner ou simplement l&apos;envie de
            passer un bon moment. Il y a toujours une bonne raison de venir.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/events"
            className="group flex items-center gap-3 rounded-full border border-white/15 px-6 py-4 text-sm font-semibold transition-all duration-300 hover:bg-white/10"
          >
            Voir les événements
            <CalendarDays className="h-4 w-4" />
          </Link>

          <Link
            href="/book"
            className="group flex items-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-semibold text-neutral-950 transition-all duration-300 hover:-translate-y-1"
          >
            Réserver
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   HOME
========================================================= */

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <main>
        <Hero />
        <Intro />
        <Experience />
        <MenuSection />
        <Events />
        <Gallery />
        <PracticalInfo />
        <FinalCTA />
      </main>
    </div>
  );
}
