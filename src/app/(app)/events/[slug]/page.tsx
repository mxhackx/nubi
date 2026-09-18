import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Ticket,
} from "lucide-react";

interface Event {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  day: string;
  month: string;
  time: string;
  location: string;
  price: string;
  heroImage: string;
  sideImageLeft: string;
  sideImageRight: string;
  description: string[];
}

const events: Event[] = [
  {
    slug: "nubi-sunset",
    title: "NUBI Sunset",
    subtitle:
      "Le soleil descend. La musique monte. La soirée commence.",
    category: "Sunset",
    date: "19 septembre 2026",
    day: "19",
    month: "SEP",
    time: "17:00 — 23:00",
    location: "NUBI · Cotonou",
    price: "Entrée libre",
    heroImage:
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=2200&q=90",
    sideImageLeft:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1000&q=85",
    sideImageRight:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85",
    description: [
      "Chaque semaine, NUBI ralentit le temps lorsque le soleil commence à disparaître. La terrasse se remplit, les premiers cocktails arrivent et la musique accompagne progressivement le changement de lumière.",
      "NUBI Sunset est pensé comme un moment de transition : un rendez-vous entre la fin de journée et le début de la nuit, entre une table, quelques verres et une programmation musicale qui évolue au fil des heures.",
      "Venez simplement profiter du coucher de soleil ou prolonger l'expérience autour de la table. L'entrée est libre et les réservations restent recommandées pour les groupes et les tables.",
    ],
  },
  {
    slug: "nubi-live",
    title: "NUBI Live",
    subtitle:
      "Une soirée autour de la musique, de la table et des rencontres.",
    category: "Music",
    date: "20 septembre 2026",
    day: "20",
    month: "SEP",
    time: "19:00 — 00:00",
    location: "NUBI · Cotonou",
    price: "Entrée libre",
    heroImage:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=2200&q=90",
    sideImageLeft:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85",
    sideImageRight:
      "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1000&q=85",
    description: [
      "NUBI Live réunit musique et gastronomie dans une atmosphère pensée pour prendre son temps. La programmation laisse une place centrale aux artistes et aux rencontres.",
      "Installez-vous autour d'une table, commandez quelques assiettes à partager et laissez la soirée évoluer au rythme du live.",
      "L'événement est accessible librement dans la limite des places disponibles. Pour dîner pendant la soirée, nous recommandons de réserver votre table à l'avance.",
    ],
  },
  {
    slug: "sunday-table",
    title: "Sunday Table",
    subtitle:
      "Un dimanche autour d'une grande table, sans avoir besoin de regarder l'heure.",
    category: "Food",
    date: "21 septembre 2026",
    day: "21",
    month: "SEP",
    time: "12:00 — 22:00",
    location: "NUBI · Cotonou",
    price: "Sur réservation",
    heroImage:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=2200&q=90",
    sideImageLeft:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85",
    sideImageRight:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85",
    description: [
      "Le dimanche chez NUBI se construit autour de la table. Une journée pour manger, discuter, écouter de la musique et prendre le temps de rester encore un peu.",
      "Sunday Table propose une expérience plus lente, avec une sélection de plats à partager et une carte pensée pour accompagner toute l'après-midi.",
      "Les tables étant limitées, la réservation est recommandée pour profiter pleinement de l'expérience.",
    ],
  },
  {
    slug: "after-dark",
    title: "NUBI After Dark",
    subtitle:
      "Quand le soleil disparaît, NUBI change de rythme.",
    category: "Night",
    date: "25 septembre 2026",
    day: "25",
    month: "SEP",
    time: "21:00 — 02:00",
    location: "NUBI · Cotonou",
    price: "Entrée libre",
    heroImage:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=2200&q=90",
    sideImageLeft:
      "https://images.unsplash.com/photo-1571266028243-d220c9c3b0c5?auto=format&fit=crop&w=1000&q=85",
    sideImageRight:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85",
    description: [
      "À la tombée de la nuit, NUBI entre dans une autre dimension. Les lumières changent, la musique prend plus de place et la terrasse devient le point de départ d'une longue soirée.",
      "After Dark rassemble DJ set, cocktails et énergie nocturne dans un format qui se prolonge jusqu'aux dernières heures.",
      "L'accès est libre. Les réservations sont disponibles pour celles et ceux qui souhaitent dîner avant de prolonger la soirée.",
    ],
  },
  {
    slug: "nubi-sessions",
    title: "NUBI Sessions",
    subtitle:
      "Une programmation musicale intimiste au cœur des soirées NUBI.",
    category: "Music",
    date: "26 septembre 2026",
    day: "26",
    month: "SEP",
    time: "19:30 — 00:00",
    location: "NUBI · Cotonou",
    price: "Entrée libre",
    heroImage:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=2200&q=90",
    sideImageLeft:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85",
    sideImageRight:
      "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1000&q=85",
    description: [
      "NUBI Sessions met la musique au centre de la soirée. Des artistes, des univers et des formats différents se succèdent dans l'atmosphère particulière du lieu.",
      "La programmation est volontairement proche du public, avec une place importante laissée à l'ambiance et aux échanges.",
      "L'entrée est libre dans la limite des places disponibles. Les réservations de table sont ouvertes.",
    ],
  },
  {
    slug: "brunch-by-nubi",
    title: "Brunch by NUBI",
    subtitle:
      "Commencer la journée doucement et la terminer beaucoup plus tard.",
    category: "Brunch",
    date: "27 septembre 2026",
    day: "27",
    month: "SEP",
    time: "11:00 — 18:00",
    location: "NUBI · Cotonou",
    price: "Sur réservation",
    heroImage:
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=2200&q=90",
    sideImageLeft:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1000&q=85",
    sideImageRight:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1000&q=85",
    description: [
      "Le brunch NUBI est une invitation à ralentir. Une grande table, une cuisine généreuse et l'atmosphère tropicale du lieu pour commencer le dimanche autrement.",
      "La matinée se prolonge naturellement vers l'après-midi, entre assiettes, boissons fraîches et musique.",
      "Les places sont limitées et la réservation est recommandée.",
    ],
  },
];

export function generateStaticParams() {
  return events.map((event) => ({
    slug: event.slug,
  }));
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex] ?? events[0];

  const previousEvent =
    events[(eventIndex - 1 + events.length) % events.length];

  const nextEvent =
    events[(eventIndex + 1) % events.length];

  return (
    <main className="min-h-screen bg-[#f5f5f3] text-black">

      {/* =====================================================
          TOP IMAGE
      ===================================================== */}

      <section className="relative h-[58vh] min-h-[440px] max-h-[720px] overflow-hidden bg-black">
        <Image
          src={event.heroImage}
          alt={event.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />

        {/* BACK */}

        <Link
          href="/events"
          className="absolute left-5 top-5 z-10 flex items-center gap-2 border border-white/25 bg-black/25 px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black sm:left-8 sm:top-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Événements
        </Link>

        {/* DATE */}

        <div className="absolute right-5 top-5 z-10 flex flex-col items-center bg-white px-4 py-3 text-black sm:right-8 sm:top-8">
          <span className="text-2xl font-semibold leading-none tracking-[-0.05em]">
            {event.day}
          </span>

          <span className="mt-1 text-[8px] font-bold tracking-[0.2em]">
            {event.month}
          </span>
        </div>

        {/* HERO CONTENT */}

        <div className="absolute bottom-0 left-0 right-0">
          <div className="mx-auto max-w-[1500px] px-5 pb-8 sm:px-8 md:px-10 md:pb-10">

            <div className="flex items-center gap-3">
              <span className="bg-white px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-black">
                {event.category}
              </span>

              <span className="text-[9px] uppercase tracking-[0.15em] text-white/60">
                {event.date}
              </span>
            </div>

            <h1 className="mt-4 max-w-5xl text-5xl font-semibold leading-[0.88] tracking-[-0.07em] text-white sm:text-6xl md:text-8xl">
              {event.title}
            </h1>

          </div>
        </div>
      </section>

      {/* =====================================================
          INTRO / SUBTITLE
      ===================================================== */}

      <section className="border-b border-black/10 bg-white px-5 py-8 sm:px-8 md:px-10 md:py-10">
        <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-[1.5fr_1fr] md:items-center">

          <h2 className="max-w-3xl text-2xl font-medium leading-[1.1] tracking-[-0.04em] sm:text-3xl md:text-4xl">
            {event.subtitle}
          </h2>

          <div className="grid grid-cols-2 border-l border-black/10 pl-6">

            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-black/30">
                Horaires
              </p>

              <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                <Clock3 className="h-3.5 w-3.5 text-black/40" />
                {event.time}
              </p>
            </div>

            <div className="border-l border-black/10 pl-5">
              <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-black/30">
                Accès
              </p>

              <p className="mt-2 text-sm font-medium">
                {event.price}
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN STORY
      ===================================================== */}

      <section className="px-5 py-12 sm:px-8 md:px-10 md:py-16">
        <div className="mx-auto max-w-[1250px]">

          {/* BLOCK 1 */}

          <div className="grid items-center gap-8 md:grid-cols-[0.72fr_1.28fr] lg:gap-14">

            <div className="relative h-[330px] overflow-hidden sm:h-[430px]">
              <Image
                src={event.sideImageLeft}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <div className="max-w-2xl">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-black/30" />

                <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-black/35">
                  L&apos;expérience
                </span>
              </div>

              <p className="text-lg leading-8 text-black/65 sm:text-xl sm:leading-9">
                {event.description[0]}
              </p>
            </div>

          </div>

          {/* BLOCK 2 */}

          <div className="my-12 grid items-center gap-8 md:grid-cols-[1.28fr_0.72fr] lg:my-16 lg:gap-14">

            <div className="order-2 max-w-2xl md:order-1">
              <p className="text-lg leading-8 text-black/65 sm:text-xl sm:leading-9">
                {event.description[1]}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-black/10 pt-5 text-[10px] uppercase tracking-[0.12em] text-black/40">
                <span className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" />
                  {event.location}
                </span>

                <span className="flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {event.date}
                </span>
              </div>
            </div>

            <div className="relative order-1 h-[330px] overflow-hidden sm:h-[430px] md:order-2">
              <Image
                src={event.sideImageRight}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

          </div>

          {/* FINAL TEXT */}

          <div className="mx-auto max-w-3xl border-t border-black/10 pt-8 text-center">
            <p className="text-base leading-7 text-black/50 sm:text-lg sm:leading-8">
              {event.description[2]}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================
          EVENT INFO
      ===================================================== */}

      <section className="border-y border-black/10 bg-white px-5 py-8 sm:px-8 md:px-10">
        <div className="mx-auto grid max-w-[1100px] divide-y divide-black/10 border border-black/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">

          <div className="p-5 sm:p-6">
            <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-black/30">
              Date
            </p>

            <div className="mt-3 flex items-center gap-3">
              <CalendarDays className="h-4 w-4 text-black/40" />

              <span className="text-sm font-medium">
                {event.date}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-black/30">
              Horaires
            </p>

            <div className="mt-3 flex items-center gap-3">
              <Clock3 className="h-4 w-4 text-black/40" />

              <span className="text-sm font-medium">
                {event.time}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-black/30">
              Lieu
            </p>

            <div className="mt-3 flex items-center gap-3">
              <MapPin className="h-4 w-4 text-black/40" />

              <span className="text-sm font-medium">
                {event.location}
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* =====================================================
          SMALL CTA
      ===================================================== */}

      <section className="bg-[#080808] px-5 py-10 text-white sm:px-8 md:px-10">
        <div className="mx-auto flex max-w-[1100px] flex-col justify-between gap-7 sm:flex-row sm:items-center">

          <div>
            <p className="text-[8px] font-semibold uppercase tracking-[0.25em] text-white/30">
              {event.date}
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.045em] sm:text-3xl">
              On se retrouve chez NUBI.
            </h2>
          </div>

          <Link
            href="/book"
            className="group flex h-11 w-fit items-center gap-3 bg-white px-5 text-[9px] font-semibold uppercase tracking-[0.14em] text-black transition-colors hover:bg-white/85"
          >
            Réserver une table

            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>

        </div>
      </section>

      {/* =====================================================
          PREVIOUS / NEXT
      ===================================================== */}

      <section className="border-b border-black/10 bg-white px-5 py-6 sm:px-8 md:px-10">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4">

          <Link
            href={`/events/${previousEvent.slug}`}
            className="group flex min-w-0 items-center gap-3"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-black/30 transition-transform group-hover:-translate-x-1" />

            <div className="min-w-0">
              <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-black/30">
                Précédent
              </p>

              <p className="mt-1 truncate text-sm font-medium">
                {previousEvent.title}
              </p>
            </div>
          </Link>

          <Link
            href="/events"
            className="hidden items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-black/35 transition-colors hover:text-black sm:flex"
          >
            Tous les événements
          </Link>

          <Link
            href={`/events/${nextEvent.slug}`}
            className="group flex min-w-0 items-center gap-3 text-right"
          >
            <div className="min-w-0">
              <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-black/30">
                Suivant
              </p>

              <p className="mt-1 truncate text-sm font-medium">
                {nextEvent.title}
              </p>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-black/30 transition-transform group-hover:translate-x-1" />
          </Link>

        </div>
      </section>

    </main>
  );
}
