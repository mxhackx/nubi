import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  HeartHandshake,
  Leaf,
} from "lucide-react";

export default function AboutPage() {
  const values = [
    {
      icon: ChefHat,
      number: "01",
      title: "La cuisine",
      text: "Des produits bruts, soigneusement choisis, travaillés avec précision et générosité.",
    },
    {
      icon: Leaf,
      number: "02",
      title: "Le rythme",
      text: "Une carte volontairement courte, pensée autour des saisons et de ce que le marché offre de meilleur.",
    },
    {
      icon: HeartHandshake,
      number: "03",
      title: "L'accueil",
      text: "Une équipe présente sans jamais être envahissante, attentive aux détails et au plaisir de recevoir.",
    },
  ];

  return (
    <main className="min-h-screen bg-white text-neutral-950">
      {/* HERO */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-8 md:px-10 md:pb-28">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-sm text-neutral-500 transition-colors duration-200 hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
          Retour à l&apos;accueil
        </Link>

        <div className="mt-20 grid gap-12 lg:grid-cols-[1.25fr_.75fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
              Le restaurant
            </p>

            <h1 className="mt-6 max-w-5xl text-6xl font-semibold leading-[0.88] tracking-[-0.07em] sm:text-8xl lg:text-[8rem]">
              Une maison
              <br />
              <span className="font-normal italic">à taille humaine.</span>
            </h1>
          </div>

          <div className="lg:pb-2">
            <div className="mb-6 h-px w-12 bg-neutral-950" />

            <p className="max-w-md text-lg leading-8 text-neutral-500">
              Restaurant est né d&apos;une idée simple : créer un endroit où
              l&apos;on mange bien, où l&apos;on se sent bien et où chaque
              détail compte.
            </p>
          </div>
        </div>
      </section>

      {/* INTRO / IMAGE */}
      <section className="border-y border-neutral-200">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="min-h-[420px] bg-neutral-100">
            <div
              className="h-full min-h-[420px] bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85')",
              }}
            />
          </div>

          <div className="flex items-center px-6 py-16 md:px-12 lg:px-16">
            <div className="max-w-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
                Notre histoire
              </p>

              <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
                Un lieu pensé pour
                <br />
                <span className="font-normal italic">prendre son temps.</span>
              </h2>

              <div className="mt-8 space-y-5 text-base leading-7 text-neutral-500">
                <p>
                  Ici, pas besoin de se presser. La cuisine évolue avec les
                  saisons, les assiettes arrivent au bon moment et la salle
                  laisse la place aux conversations.
                </p>

                <p>
                  Nous croyons qu&apos;un restaurant ne se résume pas à ce
                  qu&apos;il y a dans l&apos;assiette. C&apos;est aussi une
                  lumière, une odeur, un sourire, une table partagée et ces
                  petits moments dont on se souvient longtemps.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[.65fr_1.35fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
              Ce qui nous guide
            </p>

            <h2 className="mt-5 max-w-sm text-4xl font-semibold leading-tight tracking-[-0.05em] sm:text-5xl">
              Trois choses
              <br />
              <span className="font-normal italic">qui comptent.</span>
            </h2>
          </div>

          <div className="grid border-t border-neutral-200 sm:grid-cols-3 lg:mt-2">
            {values.map(({ icon: Icon, number, title, text }) => (
              <div
                key={title}
                className="group border-b border-neutral-200 py-8 sm:border-b-0 sm:border-r sm:px-7 sm:first:pl-0 sm:last:border-r-0 lg:py-10"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-6 w-6 stroke-[1.5]" />

                  <span className="text-xs font-medium text-neutral-400">
                    {number}
                  </span>
                </div>

                <h3 className="mt-12 text-2xl font-semibold tracking-[-0.03em]">
                  {title}
                </h3>

                <p className="mt-4 text-sm leading-6 text-neutral-500">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="bg-neutral-950 px-6 py-20 text-white md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[.4fr_1.6fr]">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">
                Notre philosophie
              </span>
            </div>

            <div>
              <p className="max-w-5xl text-4xl font-medium leading-[1.08] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                &ldquo;Le meilleur moment d&apos;un repas, c&apos;est souvent
                celui que personne n&apos;avait prévu.&rdquo;
              </p>

              <div className="mt-10 flex items-center gap-4 text-sm text-neutral-400">
                <span className="h-px w-10 bg-neutral-600" />
                <span>La maison</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
        <div className="flex flex-col gap-10 border-t border-neutral-200 pt-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
              Une table vous attend
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">
              Venez nous voir.
            </h2>

            <p className="mt-4 max-w-md text-base leading-7 text-neutral-500">
              Pour un déjeuner, un dîner ou simplement un moment à partager.
            </p>
          </div>

          <Link
            href="/book"
            className="group flex w-fit items-center gap-3 rounded-full bg-neutral-950 px-7 py-4 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-lg"
          >
            Réserver une table
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </main>
  );
}
