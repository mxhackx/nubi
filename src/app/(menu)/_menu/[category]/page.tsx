import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { sections } from "@/data/menu";

type Props = {
  params: Promise<{
    category: string;
  }>;
};

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;

  const section = sections.find(
    (item) => item.slug === category
  );

  if (!section) {
    return (
      <main className="min-h-screen bg-white px-6 py-24">
        <div className="mx-auto max-w-[1200px]">
          <h1 className="text-5xl font-medium">
            Catégorie introuvable
          </h1>

          <Link
            href="/menu"
            className="mt-8 inline-flex items-center gap-3 text-sm"
          >
            <ArrowLeft size={16} />
            Retour au menu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-[#171717]">

      {/* HERO */}

      <section className="relative min-h-[55vh] overflow-hidden">

        <Image
          src={section.image}
          alt={section.title}
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/35" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

        <div className="relative z-10 flex min-h-[55vh] items-end">

          <div className="mx-auto w-full max-w-[1500px] px-6 pb-14 lg:px-12">

            <Link
              href="/menu"
              className="mb-10 flex w-fit items-center gap-3 text-[9px] uppercase tracking-[0.3em] text-white/70 transition hover:text-white"
            >
              <ArrowLeft size={14} />
              Retour au menu
            </Link>

            <p className="text-[10px] uppercase tracking-[0.4em] text-white/60">
              {section.number} · {section.subtitle}
            </p>

            <h1 className="mt-5 text-6xl font-medium leading-[0.88] tracking-[-0.06em] text-white md:text-8xl lg:text-[9rem]">
              {section.title}
            </h1>

          </div>

        </div>

      </section>

      {/* PLATS */}

      <section className="mx-auto max-w-[1500px] px-6 py-24 lg:px-12 lg:py-36">

        <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">

          <div>

            <p className="text-[10px] uppercase tracking-[0.4em] text-[#171717]/35">
              {String(section.items.length).padStart(2, "0")} plats
            </p>

            <h2 className="mt-5 text-5xl font-medium tracking-[-0.05em] md:text-7xl">
              Toute la sélection
            </h2>

          </div>

          <p className="max-w-sm text-sm leading-7 text-[#171717]/50">
            Découvrez l'ensemble des plats proposés dans cette
            catégorie.
          </p>

        </div>

        <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">

          {section.items.map((item, index) => (

            <article
              key={item.id}
              className="group"
            >

              <Link
                href={`/menu/plats/${item.slug}`}
                className="block"
              >

                <div className="relative aspect-[0.9] overflow-hidden rounded-[2rem]">

                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />

                  <div className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-[9px] uppercase tracking-[0.2em]">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                </div>

                <div className="mt-6">

                  <div className="flex items-start justify-between gap-5">

                    <div>

                      <h3 className="text-2xl font-medium tracking-[-0.03em]">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-[#171717]/45">
                        {item.description}
                      </p>

                    </div>

                    <span className="shrink-0 text-sm text-[#8F8170]">
                      {item.price}
                    </span>

                  </div>

                  <span className="mt-5 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-[#171717]/40 transition group-hover:text-[#171717]">
                    Découvrir

                    <ArrowRight
                      size={13}
                      strokeWidth={1.2}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </span>

                </div>

              </Link>

            </article>

          ))}

        </div>

      </section>

      {/* BOTTOM */}

      <section className="border-t border-[#171717]/10">

        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-8 lg:px-12">

          <Link
            href="/menu"
            className="group flex items-center gap-3 text-[9px] uppercase tracking-[0.25em] text-[#171717]/45 transition hover:text-[#171717]"
          >
            <ArrowLeft
              size={14}
              className="transition-transform group-hover:-translate-x-1"
            />

            Retour à la carte
          </Link>

          <span className="text-[9px] uppercase tracking-[0.25em] text-[#171717]/25">
            NUBI · Cotonou
          </span>

        </div>

      </section>

    </main>
  );
}