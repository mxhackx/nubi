"use client";

import Link from "next/link";

const dishes = [
  {
    number: "01",
    title: "Le produit",
    text: "Des produits choisis avec précision, travaillés sans jamais masquer leur identité.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=90",
  },
  {
    number: "02",
    title: "Le feu",
    text: "La cuisson comme langage. La braise, la flamme et la chaleur comme révélateurs.",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=90",
  },
  {
    number: "03",
    title: "Le temps",
    text: "Des assiettes pensées dans le détail, où chaque élément trouve naturellement sa place.",
    image:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1400&q=90",
  },
];

const menu = [
  {
    title: "Menu découverte",
    description:
      "Une succession de créations imaginées autour des produits du moment.",
    price: "À partir de 45 000 FCFA",
  },
  {
    title: "Menu signature",
    description:
      "L'expérience complète de la maison, pensée comme un véritable voyage.",
    price: "À partir de 65 000 FCFA",
  },
];

export default function GastronomicPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#090B0A] text-[#EDEAE3]">
      {/* =========================================================
          NAVIGATION
      ========================================================= */}

      
      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2400&q=90"
            alt=""
            className="h-full w-full object-cover"
          />

          {/* Dark atmosphere */}
          <div className="absolute inset-0 bg-black/55" />

          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/30 to-black/10" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#090B0A] via-transparent to-black/30" />

          {/* Red atmospheric glow */}
          <div className="absolute -left-40 top-1/3 h-[500px] w-[500px] rounded-full bg-[#5E1820]/20 blur-[140px]" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-screen max-w-[1500px] flex-col justify-end px-5 pb-16 pt-32 md:px-10 md:pb-20">
          <div className="max-w-6xl">
            <div className="mb-8 flex items-center gap-4">
              <span className="h-px w-14 bg-[#9D3C45]" />

              <span className="text-[9px] uppercase tracking-[0.3em] text-white/60">
                NUBI · Restaurant gastronomique
              </span>
            </div>

            <h1 className="font-revolve text-[76px] leading-[0.82] tracking-[-0.035em] text-white sm:text-[100px] md:text-[150px] lg:text-[190px]">
              L'art
              <br />
              <span className="text-[#A9444E]">de la table.</span>
            </h1>

            <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <p className="max-w-md text-[14px] leading-7 text-white/60">
                Une cuisine contemporaine où le produit, le feu et le temps
                composent une expérience pensée jusque dans les moindres
                détails.
              </p>

              <Link
                href="/reservation"
                className="flex h-14 w-fit items-center justify-center bg-[#EDEAE3] px-8 text-[9px] uppercase tracking-[0.22em] text-[#090B0A] transition hover:bg-[#A9444E] hover:text-white"
              >
                Réserver une table
              </Link>
            </div>
          </div>

          <div className="mt-16 flex items-end justify-between border-t border-white/10 pt-5">
            <span className="text-[8px] uppercase tracking-[0.25em] text-white/35">
              Togbin · Route des Pêches · Bénin
            </span>

            <span className="hidden text-[8px] uppercase tracking-[0.25em] text-white/35 md:block">
              Scroll to discover
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================
          MANIFESTO
      ========================================================= */}

      <section className="relative px-5 py-32 md:px-10 md:py-44">
        <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-[#53151D]/10 blur-[150px]" />

        <div className="relative mx-auto max-w-[1200px]">
          <div className="grid grid-cols-1 gap-20 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="mb-7 text-[9px] uppercase tracking-[0.3em] text-[#A9444E]">
                Notre cuisine
              </p>

              <h2 className="font-revolve text-[55px] leading-[0.9] tracking-[-0.025em] md:text-[88px]">
                La nature
                <br />
                <span className="text-[#A9444E]">comme origine.</span>
              </h2>
            </div>

            <div className="flex items-end lg:col-span-5">
              <div>
                <p className="text-[15px] leading-8 text-white/55">
                  NUBI imagine une cuisine qui ne cherche pas à en faire trop.
                  Elle observe le produit, respecte son caractère et construit
                  autour de lui.
                </p>

                <p className="mt-6 text-[15px] leading-8 text-white/55">
                  Une cuisine vivante, précise et profondément attachée à son
                  environnement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          THREE PRINCIPLES
      ========================================================= */}

      <section className="border-y border-white/10 bg-[#0D100F]">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {dishes.map((item, index) => (
            <div
              key={item.number}
              className={`group relative min-h-[620px] overflow-hidden border-white/10 ${
                index !== dishes.length - 1 ? "md:border-r" : ""
              }`}
            >
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-35 grayscale transition duration-1000 group-hover:scale-105 group-hover:opacity-55 group-hover:grayscale-0"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#090B0A] via-[#090B0A]/40 to-transparent" />

              <div className="relative flex min-h-[620px] flex-col justify-between p-7 md:p-9">
                <span className="text-[9px] tracking-[0.25em] text-[#A9444E]">
                  [{item.number}]
                </span>

                <div>
                  <h3 className="font-revolve text-[48px] leading-none">
                    {item.title}
                  </h3>

                  <p className="mt-5 max-w-sm text-sm leading-7 text-white/55">
                    {item.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          FEATURE DISH
      ========================================================= */}

      <section className="px-5 py-32 md:px-10 md:py-44">
        <div className="mx-auto max-w-[1300px]">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
            <div className="relative order-2 aspect-[4/5] overflow-hidden lg:order-1 lg:col-span-6">
              <img
                src="https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=1500&q=90"
                alt=""
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

              <span className="absolute bottom-6 left-6 text-[8px] uppercase tracking-[0.25em] text-white/60">
                Une création NUBI
              </span>
            </div>

            <div className="flex flex-col justify-center lg:order-2 lg:col-span-6">
              <p className="mb-6 text-[9px] uppercase tracking-[0.3em] text-[#A9444E]">
                L'assiette
              </p>

              <h2 className="font-revolve text-[58px] leading-[0.9] md:text-[90px]">
                Chaque
                <br />
                détail
                <br />
                <span className="text-[#A9444E]">compte.</span>
              </h2>

              <p className="mt-9 max-w-md text-[15px] leading-8 text-white/55">
                Une assiette NUBI se construit comme une composition. Texture,
                température, acidité, profondeur et contraste trouvent leur
                équilibre autour du produit.
              </p>

              <Link
                href="/carte"
                className="mt-9 flex w-fit items-center gap-5 border-b border-white/20 pb-3 text-[9px] uppercase tracking-[0.22em] text-white transition hover:border-[#A9444E] hover:text-[#A9444E]"
              >
                Découvrir la carte
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          MENU
      ========================================================= */}

      <section className="relative overflow-hidden bg-[#E7E4DC] px-5 py-32 text-[#111311] md:px-10 md:py-40">
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#A9444E]/10 blur-[120px]" />

        <div className="relative mx-auto max-w-[1100px]">
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#7F3038]">
              L'expérience
            </p>

            <h2 className="mt-6 font-revolve text-[58px] leading-none md:text-[90px]">
              La carte
            </h2>

            <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-black/50">
              Deux façons de découvrir l'univers culinaire de NUBI, imaginées
              autour des produits disponibles et de la saison.
            </p>
          </div>

          <div className="mt-20 divide-y divide-black/15 border-y border-black/15">
            {menu.map((item, index) => (
              <Link
                href="/carte"
                key={item.title}
                className="group grid grid-cols-1 gap-8 py-10 transition md:grid-cols-[80px_1fr_auto] md:items-center"
              >
                <span className="text-[9px] tracking-[0.2em] text-[#7F3038]">
                  0{index + 1}
                </span>

                <div>
                  <h3 className="font-revolve text-[34px] md:text-[42px]">
                    {item.title}
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-black/50">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-10 md:block md:text-right">
                  <span className="text-[10px] uppercase tracking-[0.15em] text-black/50">
                    {item.price}
                  </span>

                  <span className="ml-5 text-xl transition group-hover:translate-x-2">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          THE PLACE
      ========================================================= */}

      <section className="relative min-h-[800px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2200&q=90"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[800px] max-w-[1500px] items-end px-5 pb-16 md:px-10 md:pb-20">
          <div className="max-w-3xl">
            <p className="mb-6 text-[9px] uppercase tracking-[0.3em] text-[#C15A65]">
              Le lieu
            </p>

            <h2 className="font-revolve text-[58px] leading-[0.88] md:text-[100px]">
              Une salle
              <br />
              <span className="text-[#A9444E]">hors du temps.</span>
            </h2>

            <p className="mt-8 max-w-xl text-[15px] leading-8 text-white/55">
              Matières brutes, lumière tamisée et architecture ouverte sur la
              nature. Le restaurant a été pensé comme un écrin pour laisser la
              cuisine occuper le premier rôle.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          GALLERY
      ========================================================= */}

      <section className="px-5 py-32 md:px-10 md:py-40">
        <div className="mx-auto max-w-[1300px]">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="mb-5 text-[9px] uppercase tracking-[0.3em] text-[#A9444E]">
                L'univers NUBI
              </p>

              <h2 className="font-revolve text-[55px] leading-none md:text-[82px]">
                Matière.
                <br />
                <span className="text-[#A9444E]">Lumière.</span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-white/45">
              Une expérience où l'espace, la cuisine et la lumière racontent
              la même histoire.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="h-[560px] overflow-hidden md:col-span-7">
              <img
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=90"
                alt=""
                className="h-full w-full object-cover transition duration-1000 hover:scale-105"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
              <div className="h-[270px] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1000&q=90"
                  alt=""
                  className="h-full w-full object-cover transition duration-1000 hover:scale-105"
                />
              </div>

              <div className="h-[270px] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=90"
                  alt=""
                  className="h-full w-full object-cover transition duration-1000 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          RESERVATION
      ========================================================= */}

      <section className="relative overflow-hidden border-t border-white/10 bg-[#0D100F] px-5 py-32 md:px-10 md:py-44">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#681923]/20 blur-[150px]" />

        <div className="relative mx-auto max-w-[1000px] text-center">
          <p className="text-[9px] uppercase tracking-[0.3em] text-[#A9444E]">
            NUBI Gastronomique
          </p>

          <h2 className="mt-7 font-revolve text-[62px] leading-[0.88] md:text-[105px]">
            Prenez
            <br />
            <span className="text-[#A9444E]">place.</span>
          </h2>

          <p className="mx-auto mt-9 max-w-md text-sm leading-7 text-white/45">
            Pour un dîner à deux, une célébration ou simplement l'envie de
            découvrir NUBI autrement.
          </p>

          <Link
            href="/reservation"
            className="mt-10 inline-flex h-14 items-center justify-center bg-[#EDEAE3] px-10 text-[9px] uppercase tracking-[0.22em] text-[#090B0A] transition hover:bg-[#A9444E] hover:text-white"
          >
            Réserver une table
          </Link>
        </div>
      </section>

      {/* =========================================================
          FOOTER MINIMAL
      ========================================================= */}

    </main>
  );
}