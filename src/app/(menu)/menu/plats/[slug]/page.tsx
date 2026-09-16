import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Leaf,
  Plus,
} from "lucide-react";

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  image: string;
  category: string;
  categoryLabel: string;
  details: string;
  ingredients: string[];
  preparation: string;
  note?: string;
};

const menuItems: MenuItem[] = [
  {
    id: "pain-au-levain",
    name: "Pain au levain",
    description:
      "Pain au levain naturellement fermenté, servi avec une huile d’olive extra vierge.",
    price: "6 €",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=2200&q=90",
    category: "01",
    categoryLabel: "À partager · Pour commencer",
    details:
      "Un pain au levain à la croûte généreuse et à la mie souple, préparé avec une fermentation lente pour développer toute sa profondeur aromatique.",
    ingredients: [
      "Farine de blé",
      "Levain naturel",
      "Eau",
      "Sel marin",
      "Huile d’olive extra vierge",
    ],
    preparation:
      "Fermentation lente du levain, façonnage à la main puis cuisson au four pour obtenir une croûte fine et croustillante.",
    note:
      "Servi tiède lorsque cela est possible.",
  },
  {
    id: "oeufs-mayonnaise",
    name: "Œufs mayonnaise",
    description:
      "Œufs fermiers, mayonnaise maison et herbes fraîches dans une version simple et précise.",
    price: "8 €",
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=2200&q=90",
    category: "01",
    categoryLabel: "À partager · Pour commencer",
    details:
      "Une interprétation précise d’un grand classique : des œufs fermiers, une mayonnaise montée maison et des herbes fraîches pour apporter fraîcheur et équilibre.",
    ingredients: [
      "Œufs fermiers",
      "Jaune d’œuf",
      "Huile",
      "Moutarde",
      "Herbes fraîches",
      "Citron",
    ],
    preparation:
      "Les œufs sont cuits avec précision puis refroidis. La mayonnaise est montée maison et assaisonnée avant le dressage.",
    note:
      "Préparation contenant des œufs et de la moutarde.",
  },
  {
    id: "champignons-rotis",
    name: "Champignons rôtis",
    description:
      "Champignons de saison rôtis à feu vif, ail, herbes fraîches et finition citronnée.",
    price: "12 €",
    image:
      "https://images.unsplash.com/photo-1504544750208-dc0358e63f7f?auto=format&fit=crop&w=2200&q=90",
    category: "01",
    categoryLabel: "À partager · Pour commencer",
    details:
      "Des champignons de saison saisis à feu vif afin de concentrer leurs arômes, puis relevés par l’ail, les herbes fraîches et une touche de citron.",
    ingredients: [
      "Champignons de saison",
      "Ail",
      "Herbes fraîches",
      "Citron",
      "Huile d’olive",
      "Sel marin",
    ],
    preparation:
      "Les champignons sont nettoyés puis rôtis rapidement à haute température avant d’être assaisonnés et terminés au citron.",
    note:
      "La variété des champignons peut évoluer selon les arrivages.",
  },
  {
    id: "poisson-du-jour",
    name: "Poisson du jour",
    description:
      "Poisson selon l’arrivage, cuisson minute et accompagnement imaginé autour des produits de saison.",
    price: "22 €",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=2200&q=90",
    category: "02",
    categoryLabel: "Les assiettes · Du marché",
    details:
      "Une assiette qui change avec la mer et le marché. Le poisson disponible le jour du service est choisi pour sa fraîcheur puis cuisiné simplement afin de préserver sa texture et son goût.",
    ingredients: [
      "Poisson selon arrivage",
      "Légumes de saison",
      "Herbes fraîches",
      "Agrumes",
      "Huile d’olive",
    ],
    preparation:
      "Le poisson est préparé et cuit minute. La garniture évolue en fonction des produits disponibles au marché.",
    note:
      "L’espèce de poisson et l’accompagnement peuvent varier selon l’arrivage.",
  },
  {
    id: "volaille-fermiere",
    name: "Volaille fermière",
    description:
      "Volaille fermière rôtie, jus réduit et garniture de saison travaillée simplement.",
    price: "24 €",
    image:
      "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=2200&q=90",
    category: "02",
    categoryLabel: "Les assiettes · Du marché",
    details:
      "Une volaille fermière rôtie doucement pour conserver une chair tendre, accompagnée d’un jus réduit et d’une garniture de saison.",
    ingredients: [
      "Volaille fermière",
      "Légumes de saison",
      "Jus de volaille",
      "Herbes",
      "Ail",
      "Beurre",
    ],
    preparation:
      "La volaille est assaisonnée puis rôtie. Le jus est travaillé séparément et réduit afin de concentrer ses arômes.",
    note:
      "La garniture évolue selon la saison.",
  },
  {
    id: "risotto",
    name: "Risotto",
    description:
      "Risotto crémeux préparé minute, légumes de saison et parmesan affiné.",
    price: "19 €",
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=2200&q=90",
    category: "02",
    categoryLabel: "Les assiettes · Du marché",
    details:
      "Un risotto préparé minute avec un riz sélectionné pour sa capacité à devenir crémeux tout en conservant une texture légèrement ferme.",
    ingredients: [
      "Riz à risotto",
      "Légumes de saison",
      "Parmesan affiné",
      "Bouillon",
      "Beurre",
      "Herbes fraîches",
    ],
    preparation:
      "Le riz est progressivement mouillé au bouillon et travaillé jusqu’à obtenir une texture crémeuse. Le parmesan et le beurre sont incorporés en finition.",
    note:
      "La composition végétale évolue selon les produits disponibles.",
  },
  {
    id: "tarte-fine-aux-pommes",
    name: "Tarte fine aux pommes",
    description:
      "Pommes finement tranchées, pâte croustillante et finition légèrement caramélisée.",
    price: "9 €",
    image:
      "https://images.unsplash.com/photo-1568571780765-9276ac8b75a4?auto=format&fit=crop&w=2200&q=90",
    category: "03",
    categoryLabel: "Pour finir · Une dernière note",
    details:
      "Une tarte fine construite autour de pommes finement tranchées et d’une pâte croustillante. Une cuisson vive permet de concentrer les fruits et de légèrement caraméliser leurs sucs.",
    ingredients: [
      "Pommes",
      "Pâte feuilletée",
      "Sucre",
      "Beurre",
      "Vanille",
      "Citron",
    ],
    preparation:
      "Les pommes sont tranchées finement puis disposées sur une pâte avant cuisson. La tarte est terminée avec une légère caramélisation.",
    note:
      "Peut être servie tiède selon le moment du service.",
  },
  {
    id: "mousse-chocolat-noir",
    name: "Mousse chocolat noir",
    description:
      "Chocolat noir intense, texture aérienne et quelques éclats croustillants.",
    price: "9 €",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=2200&q=90",
    category: "03",
    categoryLabel: "Pour finir · Une dernière note",
    details:
      "Une mousse au chocolat noir à la texture légère et aérienne, pensée pour conserver toute l’intensité du cacao sans devenir trop lourde.",
    ingredients: [
      "Chocolat noir",
      "Œufs",
      "Crème",
      "Sucre",
      "Cacao",
      "Éclats croustillants",
    ],
    preparation:
      "Le chocolat est fondu puis incorporé à une préparation montée afin de conserver une texture légère. Le dessert est ensuite reposé au frais.",
    note:
      "Préparation contenant des œufs et des produits laitiers.",
  },
  {
    id: "fromages-affines",
    name: "Fromages affinés",
    description:
      "Une sélection de fromages affinés accompagnée de condiments maison et de pain au levain.",
    price: "11 €",
    image:
      "https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&w=2200&q=90",
    category: "03",
    categoryLabel: "Pour finir · Une dernière note",
    details:
      "Une sélection de fromages choisis pour leurs profils complémentaires, accompagnés de pain au levain et de quelques condiments maison.",
    ingredients: [
      "Fromages affinés",
      "Pain au levain",
      "Condiments maison",
      "Fruits de saison",
      "Herbes fraîches",
    ],
    preparation:
      "Les fromages sont conservés et servis à température adaptée afin de révéler au mieux leurs arômes et leurs textures.",
    note:
      "La sélection évolue régulièrement selon les affinages disponibles.",
  },
];

function getItem(slug: string) {
  return menuItems.find((item) => item.id === slug);
}

export function generateStaticParams() {
  return menuItems.map((item) => ({
    slug: item.id,
  }));
}

export default async function DishPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let item = getItem(slug);

  if (!item) {
    item = getItem("pain-au-levain");
  }

  const currentIndex = menuItems.findIndex(
    (menuItem) => menuItem.id === item.id
  );

  const previousItem =
    menuItems[
      (currentIndex - 1 + menuItems.length) %
        menuItems.length
    ];

  const nextItem =
    menuItems[(currentIndex + 1) % menuItems.length];

  return (
    <main className="min-h-screen bg-white text-[#171717]">
      {/* HEADER */}
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-black/[0.08] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/menu"
            className="group flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.24em]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition-transform duration-300 group-hover:-translate-x-1">
              <ArrowLeft
                size={14}
                strokeWidth={1.4}
              />
            </span>

            <span className="hidden sm:block">
              La carte
            </span>
          </Link>

          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 text-[22px] font-semibold tracking-[-0.08em]"
          >
            NUBI
          </Link>

          <Link
            href="/reservation"
            className="group flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.22em]"
          >
            <span className="hidden sm:block">
              Réserver
            </span>

            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#171717] text-white transition-transform duration-300 group-hover:scale-105">
              <CalendarDays
                size={14}
                strokeWidth={1.4}
              />
            </span>
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative min-h-screen overflow-hidden bg-[#F4F4F4]">
        <div className="absolute inset-0">
          <Image
            src={item.image}
            alt={item.name}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        </div>

        <div className="absolute inset-0 bg-black/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/5" />

        <div className="relative z-10 flex min-h-screen items-end">
          <div className="mx-auto w-full max-w-[1500px] px-5 pb-12 sm:px-8 lg:px-12 lg:pb-16">
            <div className="flex max-w-[1050px] flex-col">
              <div className="mb-8 flex items-center gap-4 text-[9px] font-medium uppercase tracking-[0.3em] text-white/75">
                <span>
                  {item.category}
                </span>

                <span className="h-px w-10 bg-white/60" />

                <span>
                  {item.categoryLabel}
                </span>
              </div>

              <h1 className="max-w-[1050px] text-[clamp(4rem,10vw,11rem)] font-medium leading-[0.78] tracking-[-0.085em] text-white">
                {item.name}
              </h1>

              <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                <p className="max-w-[650px] text-sm leading-7 text-white/80 sm:text-base">
                  {item.description}
                </p>

                <span className="text-2xl font-medium tracking-[-0.04em] text-white">
                  {item.price}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto grid max-w-[1500px] gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:px-12 lg:py-28">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#888]">
              À propos du plat
            </p>
          </div>

          <div>
            <p className="max-w-[850px] text-[clamp(2rem,4vw,4.5rem)] font-medium leading-[1] tracking-[-0.06em]">
              {item.details}
            </p>
          </div>
        </div>
      </section>

      {/* DETAILS */}
      <section className="bg-[#F7F7F7]">
        <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="grid gap-20 lg:grid-cols-[0.65fr_1.35fr]">
            {/* LEFT */}
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#888]">
                Le détail
              </p>

              <h2 className="mt-7 text-[clamp(3rem,6vw,6rem)] font-medium leading-[0.86] tracking-[-0.075em]">
                Dans
                <br />
                l’assiette.
              </h2>
            </div>

            {/* RIGHT */}
            <div>
              {/* INGREDIENTS */}
              <div className="border-t border-black/10">
                <div className="grid gap-6 border-b border-black/10 py-8 sm:grid-cols-[220px_1fr]">
                  <p className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#888]">
                    Ingrédients
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {item.ingredients.map(
                      (ingredient) => (
                        <div
                          key={ingredient}
                          className="flex items-center gap-3 text-sm"
                        >
                          <span className="h-1 w-1 rounded-full bg-[#171717]" />
                          {ingredient}
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* PREPARATION */}
                <div className="grid gap-6 border-b border-black/10 py-8 sm:grid-cols-[220px_1fr]">
                  <p className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#888]">
                    Préparation
                  </p>

                  <p className="max-w-[650px] text-sm leading-7 text-[#666]">
                    {item.preparation}
                  </p>
                </div>

                {/* NOTE */}
                {item.note && (
                  <div className="grid gap-6 py-8 sm:grid-cols-[220px_1fr]">
                    <p className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#888]">
                      À savoir
                    </p>

                    <p className="max-w-[650px] text-sm leading-7 text-[#666]">
                      {item.note}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECONDARY IMAGE */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="relative aspect-[16/8] overflow-hidden bg-[#F4F4F4]">
            <Image
              src={item.image}
              alt={`${item.name} — NUBI`}
              fill
              className="object-cover"
              sizes="100vw"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />

            <div className="absolute bottom-6 left-6 text-white sm:bottom-8 sm:left-8">
              <p className="text-[9px] font-medium uppercase tracking-[0.3em]">
                NUBI · Cuisine
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ORDER */}
      <section className="border-y border-black/10 bg-white">
        <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#888]">
                Votre sélection
              </p>

              <p className="mt-4 text-2xl font-medium tracking-[-0.04em]">
                {item.name}
              </p>

              <p className="mt-2 text-sm text-[#666]">
                {item.price}
              </p>
            </div>

            <Link
              href="/reservation"
              className="group flex h-14 w-fit items-center gap-5 bg-[#171717] px-7 text-[9px] font-medium uppercase tracking-[0.24em] text-white transition-all duration-300 hover:bg-black"
            >
              <Plus
                size={15}
                strokeWidth={1.3}
              />

              Ajouter / réserver

              <ArrowRight
                size={15}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:translate-x-1.5"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* OTHER DISHES */}
      <section className="bg-[#F7F7F7]">
        <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="flex items-end justify-between gap-8">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#888]">
                Continuer
              </p>

              <h2 className="mt-6 text-[clamp(3rem,6vw,6rem)] font-medium leading-[0.85] tracking-[-0.075em]">
                Sur la carte.
              </h2>
            </div>

            <Link
              href="/menu"
              className="group hidden items-center gap-3 text-[9px] font-medium uppercase tracking-[0.24em] sm:flex"
            >
              Toute la carte

              <ArrowRight
                size={15}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:translate-x-1.5"
              />
            </Link>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2">
            <Link
              href={`/menu/plats/${previousItem.id}`}
              className="group relative aspect-[4/3] overflow-hidden bg-white"
            >
              <Image
                src={previousItem.image}
                alt={previousItem.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                sizes="(max-width: 640px) 100vw, 50vw"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white sm:bottom-7 sm:left-7 sm:right-7">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.28em] text-white/70">
                    Précédent
                  </p>

                  <p className="mt-2 text-2xl font-medium tracking-[-0.04em]">
                    {previousItem.name}
                  </p>
                </div>

                <ChevronLeft
                  size={20}
                  strokeWidth={1.2}
                />
              </div>
            </Link>

            <Link
              href={`/menu/plats/${nextItem.id}`}
              className="group relative aspect-[4/3] overflow-hidden bg-white"
            >
              <Image
                src={nextItem.image}
                alt={nextItem.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                sizes="(max-width: 640px) 100vw, 50vw"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white sm:bottom-7 sm:left-7 sm:right-7">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.28em] text-white/70">
                    Suivant
                  </p>

                  <p className="mt-2 text-2xl font-medium tracking-[-0.04em]">
                    {nextItem.name}
                  </p>
                </div>

                <ChevronRight
                  size={20}
                  strokeWidth={1.2}
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* RESERVATION */}
      <section className="bg-[#171717] text-white">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-12 px-5 py-20 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12 lg:py-28">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-white/50">
              NUBI
            </p>

            <h2 className="mt-7 max-w-[850px] text-[clamp(3.5rem,7vw,8rem)] font-medium leading-[0.82] tracking-[-0.08em]">
              À table,
              <br />
              bientôt.
            </h2>
          </div>

          <Link
            href="/reservation"
            className="group flex w-fit items-center gap-6 border-b border-white/30 pb-4 text-[10px] font-medium uppercase tracking-[0.25em] transition-colors hover:border-white"
          >
            Réserver une table

            <ArrowRight
              size={16}
              strokeWidth={1.3}
              className="transition-transform duration-300 group-hover:translate-x-2"
            />
          </Link>
        </div>
      </section>
    </main>
  );
}
