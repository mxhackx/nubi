import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
} from "lucide-react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import {
  Display,
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
} from "../../components/nubi-ui";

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
    heroImage: NUBI_IMAGES.soireeTerrasseBar,
    sideImageLeft: NUBI_IMAGES.preOuvertureTerrasse2,
    sideImageRight: NUBI_IMAGES.soireeCocktailTerrasse,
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
    heroImage: NUBI_IMAGES.soireeBarHote,
    sideImageLeft: NUBI_IMAGES.soireeNeon2,
    sideImageRight: NUBI_IMAGES.cocktailsNeon,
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
    heroImage: NUBI_IMAGES.evenementGrandeTable,
    sideImageLeft: NUBI_IMAGES.evenementTableFleurs,
    sideImageRight: NUBI_IMAGES.evenementDecorFleurs,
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
    heroImage: NUBI_IMAGES.soireeNeon4,
    sideImageLeft: NUBI_IMAGES.soireeNeon5,
    sideImageRight: NUBI_IMAGES.preOuverturePose2,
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
    heroImage: NUBI_IMAGES.soireeNeon3,
    sideImageLeft: NUBI_IMAGES.soireeRobeNoire,
    sideImageRight: NUBI_IMAGES.soireeBarHote2,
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
    heroImage: NUBI_IMAGES.preOuvertureTerrasse3,
    sideImageLeft: NUBI_IMAGES.preOuverturePose3,
    sideImageRight: NUBI_IMAGES.cocktailRose,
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
    <main className="min-h-screen bg-noir text-ivoire">
      <PageHero
        image={event.heroImage}
        eyebrow={`${event.category} · ${event.date}`}
        title={event.title}
        lead={event.subtitle}
        cta="Réserver une table"
        ctaHref="/book"
        footer={
          <>
            <Link
              href="/events"
              className="flex items-center gap-2 transition-colors hover:text-or"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Tous les événements
            </Link>

            <span>{event.time}</span>
            <span>{event.price}</span>
          </>
        }
      />

      <section className="nubi-shell border-b border-ivoire/10 py-24 md:py-32">
        <div className="mb-16">
          <SectionHeading
            eyebrow={`${event.day} ${event.month} · ${event.category}`}
            title="L'expérience"
            accent="NUBI."
          />
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden bg-noir-profond md:aspect-auto md:h-[430px]">
            <img
              src={event.sideImageLeft}
              alt=""
              className="h-full w-full object-cover saturate-[0.85] brightness-[0.85]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/60 via-transparent to-transparent" />
          </div>

          <div className="max-w-2xl">
            <Eyebrow rule className="mb-8">
              Le moment
            </Eyebrow>

            <p className="text-sm leading-7 text-ivoire/50">
              {event.description[0]}
            </p>
          </div>
        </div>

        <div className="mt-16 grid items-center gap-10 md:mt-20 md:grid-cols-[1.28fr_0.72fr] lg:gap-16">
          <div className="order-2 max-w-2xl md:order-1">
            <Eyebrow rule className="mb-8">
              L&apos;ambiance
            </Eyebrow>

            <p className="text-sm leading-7 text-ivoire/50">
              {event.description[1]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ivoire/10 pt-6 text-[10px] uppercase tracking-[0.25em] text-ivoire/40">
              <span className="flex items-center gap-3 text-or">
                <MapPin size={14} />
                {event.location}
              </span>

              <span className="flex items-center gap-3 text-or">
                <CalendarDays size={14} />
                {event.date}
              </span>
            </div>
          </div>

          <div className="relative order-1 aspect-[4/5] overflow-hidden bg-noir-profond md:order-2 md:aspect-auto md:h-[430px]">
            <img
              src={event.sideImageRight}
              alt=""
              className="h-full w-full object-cover saturate-[0.85] brightness-[0.85]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/60 via-transparent to-transparent" />
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-3xl border-t border-ivoire/10 pt-10 text-center">
          <p className="text-sm leading-7 text-ivoire/50">
            {event.description[2]}
          </p>
        </div>
      </section>

      <section className="nubi-shell border-b border-ivoire/10 py-16">
        <div className="grid divide-y divide-ivoire/10 border border-ivoire/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
              Date
            </p>

            <div className="mt-3 flex items-center gap-3">
              <CalendarDays className="h-4 w-4 text-or" />

              <span className="text-sm text-ivoire">{event.date}</span>
            </div>
          </div>

          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
              Horaires
            </p>

            <div className="mt-3 flex items-center gap-3">
              <Clock3 className="h-4 w-4 text-or" />

              <span className="text-sm text-ivoire">{event.time}</span>
            </div>
          </div>

          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
              Lieu
            </p>

            <div className="mt-3 flex items-center gap-3">
              <MapPin className="h-4 w-4 text-or" />

              <span className="text-sm text-ivoire">{event.location}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="nubi-shell border-b border-ivoire/10 py-10">
        <div className="flex items-center justify-between gap-6">
          <Link
            href={`/events/${previousEvent.slug}`}
            className="group flex min-w-0 items-center gap-4"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ivoire/35 transition-all duration-500 group-hover:-translate-x-1 group-hover:text-or" />

            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.25em] text-ivoire/35">
                Précédent
              </p>

              <Display as="h3" className="mt-1 truncate text-xl leading-tight">
                {previousEvent.title}
              </Display>
            </div>
          </Link>

          <Link
            href="/events"
            className="hidden items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-ivoire/40 transition-colors hover:text-or sm:flex"
          >
            Tous les événements
          </Link>

          <Link
            href={`/events/${nextEvent.slug}`}
            className="group flex min-w-0 items-center gap-4 text-right"
          >
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.25em] text-ivoire/35">
                Suivant
              </p>

              <Display as="h3" className="mt-1 truncate text-xl leading-tight">
                {nextEvent.title}
              </Display>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-ivoire/35 transition-all duration-500 group-hover:translate-x-1 group-hover:text-or" />
          </Link>
        </div>
      </section>

      <ReserveBanner
        eyebrow={`NUBI · ${event.date}`}
        title="On se retrouve"
        accent="chez NUBI."
        lead={event.subtitle}
      />
    </main>
  );
}
