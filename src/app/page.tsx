"use client";

import Link from "next/link";
import Image from "next/image";
import {
  HomeIcon,
  Info,
  Mail,
  Utensils,
  CalendarCheck,
  CalendarPlus,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

/* =========================================================
   FOOTER
========================================================= */

function Footer({ nav_links }: { nav_links: NavLink[] }) {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 px-6 py-8 md:px-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link
          href={nav_links[0].href}
          className="rounded-full transition-opacity duration-200 hover:opacity-60"
        >
          <Image
            src="/logo.png"
            alt="Restaurant Logo"
            width={35}
            height={35}
            className="object-contain"
          />
        </Link>

        <Link
          href="/book"
          className="flex items-center gap-2 text-sm font-medium text-neutral-600 transition-colors duration-200 hover:text-neutral-950"
        >
          Book Now
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </footer>
  );
}

/* =========================================================
   BODY
========================================================= */

function Body({
  hero,
  sub_title,
  cta,
}: {
  hero: string;
  sub_title: string;
  cta: string[];
}) {
  return (
    <main>
      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center text-center">
          {/* Small label */}
          <div className="mb-7 flex items-center gap-3">
            <span className="h-px w-8 bg-neutral-300" />

            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
              Our restaurant
            </p>

            <span className="h-px w-8 bg-neutral-300" />
          </div>

          {/* Hero title */}
          <h1 className="max-w-5xl text-5xl font-semibold leading-[0.95] tracking-[-0.06em] text-neutral-950 sm:text-6xl md:text-7xl lg:text-8xl">
            {hero}
          </h1>

          {/* Subtitle */}
          <p className="mt-7 max-w-xl text-base leading-7 text-neutral-500 sm:text-lg">
            {sub_title}
          </p>

          {/* =================================================
              HERO IMAGE
          ================================================= */}

          <div className="relative mt-12 h-[430px] w-full max-w-6xl overflow-hidden rounded-[2rem] sm:mt-16 sm:h-[540px] md:rounded-[2.5rem]">
            <Image
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=90"
              alt="Elegant restaurant interior"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover transition-transform duration-1000 hover:scale-[1.02]"
            />

            {/* Subtle overlay */}
            <div className="absolute inset-0 bg-black/10" />

            {/* Image label */}
            <div className="absolute bottom-5 left-5 rounded-full border border-white/30 bg-black/30 px-4 py-2 text-xs font-medium text-white backdrop-blur-md sm:bottom-7 sm:left-7">
              A table is waiting for you
            </div>

            {/* =================================================
                CTA
            ================================================= */}

            <Link
              href="/book"
              className="
                group
                absolute
                bottom-5
                right-5
                z-10
                flex
                items-center
                gap-2
                rounded-full
                bg-white
                px-5
                py-3.5
                text-sm
                font-medium
                text-neutral-950
                shadow-xl
                transition-all
                duration-300
                hover:-translate-y-1
                hover:shadow-2xl
                sm:bottom-7
                sm:right-7
                sm:px-6
              "
            >
              {cta[0]}

              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Secondary CTA */}
          <Link
            href="/menu"
            className="
              group
              mt-6
              flex
              items-center
              gap-2
              text-sm
              font-semibold
              text-neutral-950
              transition-all
              duration-200
              hover:gap-3
            "
          >
            {cta[1]}

            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </section>

      {/* =====================================================
          RESTAURANT INTRO
      ===================================================== */}

      <section className="border-t border-neutral-200 px-6 py-20 md:px-10">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_.9fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">
              Our restaurant
            </p>

            <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-[-.05em] sm:text-6xl">
              Simple food, carefully made.
            </h2>
          </div>

          <div className="self-end">
            <p className="text-base leading-7 text-neutral-500">
              We cook with seasonal ingredients, honest techniques and the
              belief that a great meal should feel generous, relaxed and
              memorable.
            </p>

            <Link
              href="/about"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-neutral-950 transition hover:gap-3"
            >
              Discover our story
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================
          MENU PREVIEW
      ===================================================== */}

      <section className="bg-neutral-50 px-6 py-20 md:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">
                From the menu
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">
                A taste of what&apos;s cooking.
              </h2>
            </div>

            <Link
              href="/menu"
              className="hidden items-center gap-2 text-sm font-semibold sm:flex"
            >
              View Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              {
                name: "Roasted mushrooms",
                description: "Garlic, herbs, sourdough",
                price: "12 €",
                image:
                  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=85",
              },
              {
                name: "Catch of the day",
                description: "Citrus butter, seasonal greens",
                price: "22 €",
                image:
                  "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85",
              },
              {
                name: "Apple tart",
                description: "Vanilla cream, sea salt",
                price: "9 €",
                image:
                  "https://images.unsplash.com/photo-1562007908-17c67e878c88?auto=format&fit=crop&w=700&q=85",
              },
            ].map(({ name, description, price, image }) => (
              <article
                key={name}
                className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={image}
                    alt={name}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold">{name}</h3>

                      <p className="mt-2 text-sm leading-6 text-neutral-500">
                        {description}
                      </p>
                    </div>

                    <strong className="text-sm">{price}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Link
            href="/menu"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold sm:hidden"
          >
            View Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* =====================================================
          AVIS
      ===================================================== */}

      <section className="border-t border-neutral-200 px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-5xl">

          {/* Header */}
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-500">
                Avis
              </p>

              <h2 className="mt-4 max-w-2xl text-4xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-6xl">
                Des tables dont
                <br />
                <span className="font-normal italic">
                  on se souvient.
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-3 md:pb-1">
              <span className="text-3xl font-semibold tracking-[-0.04em]">
                4.9
              </span>

              <div>
                <div
                  className="text-sm tracking-[0.12em]"
                  aria-label="5 étoiles sur 5"
                >
                  ★★★★★
                </div>

                <p className="mt-1 text-[11px] text-neutral-400">
                  128 avis
                </p>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="mt-16 border-t border-neutral-200">

            {/* Review 1 */}
            <article className="grid gap-8 border-b border-neutral-200 py-10 md:grid-cols-[160px_1fr_auto] md:gap-12">
              <div>
                <p className="text-sm font-semibold">
                  Camille R.
                </p>

                <p className="mt-1 text-xs text-neutral-400">
                  Paris · dîner
                </p>
              </div>

              <div>
                <div
                  className="text-xs tracking-[0.15em]"
                  aria-label="5 étoiles sur 5"
                >
                  ★★★★★
                </div>

                <p className="mt-5 max-w-2xl text-lg font-medium leading-7 tracking-[-0.02em] sm:text-xl">
                  &ldquo;Une très belle découverte. Les assiettes sont
                  précises, les produits vraiment bien travaillés et
                  le service particulièrement attentionné.&rdquo;
                </p>
              </div>

              <p className="text-xs text-neutral-400 md:text-right">
                Sept. 2026
              </p>
            </article>

            {/* Review 2 */}
            <article className="grid gap-8 border-b border-neutral-200 py-10 md:grid-cols-[160px_1fr_auto] md:gap-12">
              <div>
                <p className="text-sm font-semibold">
                  Thomas M.
                </p>

                <p className="mt-1 text-xs text-neutral-400">
                  Lyon · dîner
                </p>
              </div>

              <div>
                <div
                  className="text-xs tracking-[0.15em]"
                  aria-label="5 étoiles sur 5"
                >
                  ★★★★★
                </div>

                <p className="mt-5 max-w-2xl text-lg font-medium leading-7 tracking-[-0.02em] sm:text-xl">
                  &ldquo;Une cuisine généreuse sans être excessive.
                  Tout était juste, de l&apos;entrée au dessert. Nous
                  reviendrons avec plaisir.&rdquo;
                </p>
              </div>

              <p className="text-xs text-neutral-400 md:text-right">
                Août 2026
              </p>
            </article>

            {/* Review 3 */}
            <article className="grid gap-8 border-b border-neutral-200 py-10 md:grid-cols-[160px_1fr_auto] md:gap-12">
              <div>
                <p className="text-sm font-semibold">
                  Sarah L.
                </p>

                <p className="mt-1 text-xs text-neutral-400">
                  Paris · déjeuner
                </p>
              </div>

              <div>
                <div
                  className="text-xs tracking-[0.15em]"
                  aria-label="5 étoiles sur 5"
                >
                  ★★★★★
                </div>

                <p className="mt-5 max-w-2xl text-lg font-medium leading-7 tracking-[-0.02em] sm:text-xl">
                  &ldquo;Le lieu est magnifique, mais c&apos;est surtout
                  l&apos;accueil qui nous a marqués. Une expérience
                  simple, élégante et très agréable.&rdquo;
                </p>
              </div>

              <p className="text-xs text-neutral-400 md:text-right">
                Juil. 2026
              </p>
            </article>

            {/* Review 4 */}
            <article className="grid gap-8 border-b border-neutral-200 py-10 md:grid-cols-[160px_1fr_auto] md:gap-12">
              <div>
                <p className="text-sm font-semibold">
                  Julien D.
                </p>

                <p className="mt-1 text-xs text-neutral-400">
                  Bordeaux · dîner
                </p>
              </div>

              <div>
                <div
                  className="text-xs tracking-[0.15em]"
                  aria-label="4 étoiles sur 5"
                >
                  ★★★★☆
                </div>

                <p className="mt-5 max-w-2xl text-lg font-medium leading-7 tracking-[-0.02em] sm:text-xl">
                  &ldquo;Très belle adresse pour un dîner à deux. Une
                  carte courte mais maîtrisée, avec de belles associations
                  et une salle qui reste chaleureuse.&rdquo;
                </p>
              </div>

              <p className="text-xs text-neutral-400 md:text-right">
                Juin 2026
              </p>
            </article>

            {/* Review 5 */}
            <article className="grid gap-8 border-b border-neutral-200 py-10 md:grid-cols-[160px_1fr_auto] md:gap-12">
              <div>
                <p className="text-sm font-semibold">
                  Élodie P.
                </p>

                <p className="mt-1 text-xs text-neutral-400">
                  Paris · dîner
                </p>
              </div>

              <div>
                <div
                  className="text-xs tracking-[0.15em]"
                  aria-label="5 étoiles sur 5"
                >
                  ★★★★★
                </div>

                <p className="mt-5 max-w-2xl text-lg font-medium leading-7 tracking-[-0.02em] sm:text-xl">
                  &ldquo;Nous sommes venus pour l&apos;anniversaire de
                  mon compagnon et l&apos;équipe a rendu la soirée
                  vraiment spéciale. Mention particulière pour le dessert.&rdquo;
                </p>
              </div>

              <p className="text-xs text-neutral-400 md:text-right">
                Mai 2026
              </p>
            </article>
          </div>

          {/* Bottom */}
          <div className="flex flex-col justify-between gap-6 pt-8 sm:flex-row sm:items-center">
            <p className="max-w-md text-xs leading-5 text-neutral-400">
              Avis recueillis auprès de nos clients après leur
              visite au restaurant.
            </p>

            <Link
              href="/book"
              className="group flex w-fit items-center gap-2 text-sm font-semibold text-neutral-950 transition-all duration-200 hover:gap-3"
            >
              Réserver une table

              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================
          FINAL CTA
      ===================================================== */}

      <section className="bg-neutral-950 px-6 py-24 text-white md:px-10 md:py-32">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-500">
              Your table is waiting
            </p>

            <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-6xl">
              See you
              <br />
              <span className="font-normal italic">
                soon.
              </span>
            </h2>
          </div>

          <Link
            href="/book"
            className="group flex w-fit items-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-semibold text-neutral-950 transition-all duration-300 hover:-translate-y-1"
          >
            Book a Table

            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </main>
  );
}

/* =========================================================
   HOME
========================================================= */

export default function Home() {
  const hero = "Welcome to Our Restaurant";

  const sub_title = "Enjoy the best food in town!";

  const cta = ["Book a Table", "View Menu"];

  const nav_links: NavLink[] = [
    {
      name: "Home",
      href: "/",
      icon: HomeIcon,
    },
    {
      name: "About",
      href: "/about",
      icon: Info,
    },
    {
      name: "Contact",
      href: "/contact",
      icon: Mail,
    },
    {
      name: "Menu",
      href: "/menu",
      icon: Utensils,
    },
    {
      name: "My Booking",
      href: "/booking",
      icon: CalendarCheck,
    },
    {
      name: "Book a Table",
      href: "/book",
      icon: CalendarPlus,
    },
  ];

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <Body
        hero={hero}
        sub_title={sub_title}
        cta={cta}
      />
    </div>
  );
}
