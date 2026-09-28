import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { allMenuItems, findItem, itemHref, menuSections, neighboursOf } from "@/lib/nubi/menu";
import { Cta, Eyebrow, Glow, PageHero, ReserveBanner } from "../../../components/nubi-ui";
import { AddToSelection } from "../../selection";

export function generateStaticParams() {
  return menuSections.flatMap((section) =>
    section.items.map((item) => ({
      category: section.slug,
      slug: item.slug,
    }))
  );
}

export function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  return params.then(({ category, slug }) => {
    const item = findItem(category, slug);

    return {
      title: item ? `${item.name} · La carte NUBI` : "La carte NUBI",
      description: item?.description,
    };
  });
}

export default async function DishPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const item = findItem(category, slug);

  if (!item) {
    notFound();
  }

  const neighbours = neighboursOf(item);
  const section = menuSections.find((entry) => entry.slug === category);

  return (
    <main className="bg-noir text-ivoire">
      <PageHero
        image={item.image}
        eyebrow={`${item.category} · ${item.categoryLabel}`}
        title={item.name}
        lead={item.description}
        tone="lumiere"
        footer={
          <>
            <Link
              href={section ? `/carte/${section.slug}` : "/carte"}
              className="text-ivoire/60 transition-colors duration-300 hover:text-or"
            >
              ← {section?.title ?? "La carte"}
            </Link>

            <span>
              {neighbours ? `${neighbours.index + 1} / ${allMenuItems.length}` : ""}
            </span>
          </>
        }
      />

      {/* =========================================================
          LE RÉCIT
      ========================================================= */}

      {item.details && (
        <section className="border-b border-ivoire/10 px-6 py-24 md:px-10 md:py-32">
          <div className="nubi-shell grid gap-12 md:grid-cols-[0.35fr_1fr]">
            <Eyebrow>À propos du plat</Eyebrow>

            <p className="font-revolve text-[clamp(1.8rem,3.6vw,3.4rem)] leading-[1.18] tracking-[-0.02em] text-ivoire/85">
              {item.details}
            </p>
          </div>
        </section>
      )}

      {/* =========================================================
          LE DÉTAIL
      ========================================================= */}

      <section className="relative bg-noir-profond px-6 py-24 md:px-10 md:py-32">
        <Glow color="#18382D" opacity="26" className="-right-40 top-16" />

        <div className="nubi-shell relative grid gap-16 md:grid-cols-[0.4fr_1fr]">
          <div>
            <Eyebrow>Le détail</Eyebrow>

            <h2 className="mt-6 font-revolve text-[clamp(2.6rem,5.5vw,4.6rem)] leading-[0.9] text-ivoire">
              Dans
              <br />
              l'assiette.
            </h2>
          </div>

          <div className="border-t border-ivoire/10">
            {item.ingredients && item.ingredients.length > 0 && (
              <div className="grid gap-5 border-b border-ivoire/10 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-ivoire/35">
                  Ingrédients
                </p>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {item.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="flex items-center gap-3 text-sm text-ivoire/70"
                    >
                      <span className="h-1 w-1 rounded-full bg-or" />
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.preparation && (
              <div className="grid gap-5 border-b border-ivoire/10 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-ivoire/35">
                  Préparation
                </p>

                <p className="max-w-xl text-sm leading-7 text-ivoire/55">
                  {item.preparation}
                </p>
              </div>
            )}

            {item.note && (
              <div className="grid gap-5 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-ivoire/35">
                  À savoir
                </p>

                <p className="max-w-xl text-sm leading-7 text-ivoire/55">
                  {item.note}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          VOTRE SÉLECTION
      ========================================================= */}

      <section className="border-t border-ivoire/10 px-6 py-20 md:px-10">
        <div className="nubi-shell flex flex-col gap-8 border border-ivoire/15 bg-noir p-8 sm:flex-row sm:items-center sm:justify-between md:p-10">
          <div>
            <Eyebrow>Votre sélection</Eyebrow>

            <h3 className="mt-4 font-revolve text-4xl leading-none text-ivoire">
              {item.name}
            </h3>

            <p className="mt-3 text-sm text-ivoire/45">
              Prix indiqué sur la carte remise en salle
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <AddToSelection item={item} />

            <Cta href="/book">Réserver</Cta>
          </div>
        </div>
      </section>

      {/* =========================================================
          PRÉCÉDENT / SUIVANT
      ========================================================= */}

      {neighbours && (
        <section className="border-t border-ivoire/10 px-6 py-24 md:px-10 md:py-32">
          <div className="nubi-shell">
            <div className="mb-12 flex items-end justify-between gap-8">
              <div>
                <Eyebrow>Continuer</Eyebrow>

                <h2 className="mt-5 font-revolve text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.9] text-ivoire">
                  Sur la carte.
                </h2>
              </div>

              <Link
                href="/carte"
                className="hidden items-center gap-3 text-[9px] font-medium uppercase tracking-[0.25em] text-ivoire/50 transition-colors duration-500 hover:text-or sm:inline-flex"
              >
                Toute la carte
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid gap-px bg-ivoire/10 sm:grid-cols-2">
              {[
                { entry: neighbours.previous, dir: "Précédent" },
                { entry: neighbours.next, dir: "Suivant" },
              ].map(({ entry, dir }) => (
                <Link
                  key={dir}
                  href={itemHref(entry)}
                  className="group relative min-h-[300px] overflow-hidden bg-noir"
                >
                  <img
                    src={entry.image}
                    alt={entry.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-40 grayscale transition duration-1000 group-hover:scale-105 group-hover:opacity-60 group-hover:grayscale-0"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/40 to-transparent" />

                  <div className="relative flex h-full flex-col justify-between p-7 md:p-9">
                    <span className="text-[9px] uppercase tracking-[0.25em] text-or">
                      {dir}
                    </span>

                    <div>
                      <h3 className="font-revolve text-3xl leading-none text-ivoire md:text-4xl">
                        {entry.name}
                      </h3>

                      <p className="mt-3 max-w-sm text-[11px] leading-5 text-ivoire/50">
                        {entry.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <ReserveBanner
        eyebrow={`NUBI · ${item.categoryLabel}`}
        title="À table"
        accent="maintenant."
        lead={item.description}
      />
    </main>
  );
}
