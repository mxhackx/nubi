"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

const dishes = [
  {
    number: "01",
    name: "Pintade braisée",
    description:
      "Maïs grillé, sauce moyo, herbes fraîches",
    price: "18 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=90",
  },
  {
    number: "02",
    name: "Poisson du Golfe",
    description:
      "Fonio, tomates fumées, piment doux",
    price: "16 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1544943910-4c1dc44aab44?auto=format&fit=crop&w=1400&q=90",
  },
  {
    number: "03",
    name: "Crème de maïs",
    description:
      "Vanille, cacahuète torréfiée, fleur de sel",
    price: "7 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1400&q=90",
  },
];

const details = [
  {
    label: "Cuisine",
    value: "Béninoise contemporaine",
  },
  {
    label: "Adresse",
    value: "Cotonou · Route des Pêches",
  },
  {
    label: "Service",
    value: "Dîner · Expériences privées",
  },
];

export default function RestaurantPage() {
  return (
    <main className="min-h-screen bg-[#f8f7f3] text-[#171714]">

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative min-h-screen overflow-hidden">

        <Image
          src="https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=2400&q=95"
          alt="Restaurant NUBI"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/20" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/10" />

        <div className="relative z-10 flex min-h-screen flex-col justify-end px-6 pb-8 md:px-12 md:pb-12 lg:px-16">

          <div className="mx-auto w-full max-w-[1500px]">

            <div className="grid items-end gap-12 lg:grid-cols-[1fr_300px]">

              <div>

                <div className="mb-6 flex items-center gap-3">

                  <span className="h-px w-8 bg-white/70" />

                  <p className="text-[11px] font-medium text-white/80">
                    Restaurant · Cotonou
                  </p>

                </div>

                <h1 className="max-w-6xl text-[18vw] font-medium leading-[0.82] tracking-[-0.07em] text-white sm:text-[7rem] md:text-[9rem] lg:text-[11rem]">

                  Le goût

                  <br />

                  <span className="ml-[7vw] md:ml-24">
                    autrement.
                  </span>

                </h1>

                <p className="mt-8 max-w-lg text-sm leading-7 text-white/75 md:text-base">
                  Une cuisine béninoise contemporaine, pensée autour
                  de nos produits, de nos gestes et de ce qui nous
                  rassemble.
                </p>

              </div>

              <div className="border-t border-white/30 pt-5 text-white">

                <p className="text-[10px] font-medium text-white/55">
                  L'expérience <span className="font-revolve">NUBI</span>
                </p>

                <p className="mt-4 text-2xl font-medium leading-tight">
                  Une table pour manger,
                  <br />
                  partager et rester.
                </p>

                <Link
                  href="/book"
                  className="group mt-7 inline-flex items-center gap-3 border-b border-white/50 pb-2 text-[11px] font-medium"
                >
                  Réserver une table

                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>

              </div>

            </div>

            <div className="mt-14 flex items-center justify-between border-t border-white/20 pt-5">

              <p className="text-[10px] text-white/50">
                Cotonou · Cotonou · Bénin
              </p>

              <div className="hidden items-center gap-3 text-[10px] text-white/45 md:flex">
                Découvrir
                <ArrowDown className="h-3.5 w-3.5" />
              </div>

            </div>

          </div>

        </div>
      </section>


      {/* =====================================================
          INTRODUCTION
      ===================================================== */}

      <section className="bg-[#f8f7f3] px-6 py-24 md:px-12 md:py-36">

        <div className="mx-auto max-w-7xl">

          <div className="grid gap-16 lg:grid-cols-[0.55fr_1.45fr]">

            <div>

              <p className="text-[11px] font-medium text-black/40">
                01 / Notre cuisine
              </p>

              <div className="mt-6 h-px w-12 bg-black/20" />

              <p className="mt-6 max-w-xs text-lg leading-8 text-black/55">
                Faire découvrir le Bénin autrement,
                sans jamais lui faire perdre son identité.
              </p>

            </div>

            <div>

              <h2 className="max-w-5xl text-4xl font-medium leading-[1.05] tracking-[-0.05em] md:text-6xl lg:text-7xl">

                Une cuisine qui évolue,
                <span className="text-black/40">
                  {" "}
                  sans oublier
                </span>{" "}
                d'où elle vient.

              </h2>

              <div className="mt-12 grid gap-8 md:grid-cols-2">

                <p className="text-sm leading-8 text-black/55">
                  Le maïs, l'igname, le gari, les poissons du
                  littoral, les piments, les herbes et les épices
                  constituent notre point de départ.
                </p>

                <p className="text-sm leading-8 text-black/55">
                  Nous les travaillons avec précision pour révéler
                  leurs textures, leurs parfums et leurs contrastes,
                  tout en conservant ce qui fait leur caractère.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          LARGE IMAGE
      ===================================================== */}

      <section className="px-4 md:px-6">

        <div className="relative mx-auto h-[72vh] max-w-[1500px] overflow-hidden rounded-[2px]">

          <Image
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2200&q=95"
            alt="Salle du restaurant NUBI"
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/15" />

          <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12">

            <p className="text-4xl font-medium tracking-[-0.04em] text-white md:text-6xl">
              Plus qu'un dîner.
            </p>

            <p className="mt-3 text-sm text-white/65">
              Une expérience à vivre.
            </p>

          </div>

        </div>

      </section>


      {/* =====================================================
          PHILOSOPHY
      ===================================================== */}

      <section className="bg-[#f8f7f3] px-6 py-24 md:px-12 md:py-36">

        <div className="mx-auto max-w-7xl">

          <div className="border-b border-black/10 pb-8">

            <p className="text-[11px] font-medium text-black/40">
              02 / Notre approche
            </p>

            <h2 className="mt-5 max-w-4xl text-4xl font-medium leading-[1] tracking-[-0.05em] md:text-6xl">

              Le produit.
              <br />

              <span className="text-black/40">
                Le geste. Le partage.
              </span>

            </h2>

          </div>

          <div className="grid md:grid-cols-3">

            {[
              {
                number: "01",
                title: "Le produit",
                text: "Des produits choisis pour leur goût, leur saisonnalité et leur histoire.",
              },
              {
                number: "02",
                title: "Le geste",
                text: "Une cuisine précise qui cherche à révéler plutôt qu'à masquer.",
              },
              {
                number: "03",
                title: "Le partage",
                text: "Parce qu'une grande table reste avant tout une histoire de personnes.",
              },
            ].map((item, index) => (

              <article
                key={item.number}
                className={`min-h-[300px] border-b border-black/10 p-7 md:p-10 ${
                  index !== 2 ? "md:border-r" : ""
                }`}
              >

                <div className="flex items-center justify-between">

                  <span className="text-sm font-medium text-black/30">
                    {item.number}
                  </span>

                  <ArrowUpRight className="h-4 w-4 text-black/25" />

                </div>

                <div className="mt-24">

                  <h3 className="text-2xl font-medium tracking-[-0.03em]">
                    {item.title}
                  </h3>

                  <p className="mt-4 max-w-xs text-sm leading-7 text-black/50">
                    {item.text}
                  </p>

                </div>

              </article>

            ))}

          </div>

        </div>

      </section>


      {/* =====================================================
          MENU
      ===================================================== */}

      <section className="bg-[#f8f7f3] px-6 py-24 md:px-12 md:py-36">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col justify-between gap-8 border-b border-black/10 pb-10 md:flex-row md:items-end">

            <div>

              <p className="text-[11px] font-medium text-black/40">
                03 / La carte
              </p>

              <h2 className="mt-5 text-5xl font-medium leading-[0.95] tracking-[-0.06em] md:text-7xl">

                Quelques créations
                <br />

                <span className="text-black/40">
                  de la maison.
                </span>

              </h2>

            </div>

            <Link
              href="/menu"
              className="group inline-flex items-center gap-3 text-[11px] font-medium"
            >
              Découvrir la carte

              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>

          </div>


          <div className="mt-14 grid gap-10 md:grid-cols-3">

            {dishes.map((dish) => (

              <article
                key={dish.name}
                className="group"
              >

                <div className="relative aspect-[0.82] overflow-hidden">

                  <Image
                    src={dish.image}
                    alt={dish.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="absolute left-4 top-4">

                    <span className="text-[11px] font-medium text-white">
                      {dish.number}
                    </span>

                  </div>

                </div>


                <div className="border-b border-black/10 py-6">

                  <div className="flex items-start justify-between gap-5">

                    <div>

                      <h3 className="text-2xl font-medium tracking-[-0.03em]">
                        {dish.name}
                      </h3>

                      <p className="mt-3 max-w-xs text-xs leading-6 text-black/45">
                        {dish.description}
                      </p>

                    </div>

                    <span className="shrink-0 text-xs font-medium text-black/55">
                      {dish.price}
                    </span>

                  </div>

                </div>

              </article>

            ))}

          </div>

        </div>

      </section>


      {/* =====================================================
          DETAILS
      ===================================================== */}

      <section className="border-t border-black/10 bg-[#f8f7f3] px-6 py-16 md:px-12">

        <div className="mx-auto max-w-7xl">

          <div className="grid md:grid-cols-3">

            {details.map((detail, index) => (

              <div
                key={detail.label}
                className={`py-6 md:px-10 ${
                  index !== 0
                    ? "border-t border-black/10 md:border-l md:border-t-0"
                    : ""
                }`}
              >

                <p className="text-[10px] font-medium text-black/35">
                  {detail.label}
                </p>

                <p className="mt-3 text-xl font-medium tracking-[-0.02em]">
                  {detail.value}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* =====================================================
          FINAL STATEMENT
      ===================================================== */}

      <section className="bg-[#f8f7f3] px-6 py-28 md:px-12 md:py-44">

        <div className="mx-auto max-w-6xl text-center">

          <p className="text-[11px] font-medium text-black/30">
            L'esprit <span className="font-revolve">NUBI</span>
          </p>

          <h2 className="mt-8 text-5xl font-medium leading-[1.02] tracking-[-0.06em] md:text-7xl lg:text-8xl">

            Des racines bien ancrées.

            <br />

            <span className="text-black/40">
              Une cuisine en mouvement.
            </span>

          </h2>

          <Link
            href="/book"
            className="group mt-12 inline-flex items-center gap-4 bg-[#171714] px-7 py-4 text-[11px] font-medium text-white transition hover:bg-black"
          >
            Réserver une table

            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>

        </div>

      </section>


      {/* =====================================================
          BOTTOM IMAGE
      ===================================================== */}

      <section className="px-4 pb-4 md:px-6 md:pb-6">

        <div className="relative h-[65vh] overflow-hidden">

          <Image
            src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=2200&q=95"
            alt="Table du restaurant NUBI"
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/25" />

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12">

            <p className="text-[11px] font-medium text-white/55">
              <span className="font-revolve">NUBI</span> · Cotonou
            </p>

            <p className="mt-4 text-4xl font-medium tracking-[-0.04em] text-white md:text-6xl">
              À bientôt autour de la table.
            </p>

          </div>

        </div>

      </section>

    </main>
  );
}
