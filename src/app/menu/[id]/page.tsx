"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { use, useState } from "react";

const dishes = {
  "pain-au-levain": {
    name: "Pain au levain",
    category: "À partager",
    description: "Beurre fumé, fleur de sel",
    longDescription:
      "Un pain au levain croustillant à l'extérieur et généreusement moelleux à l'intérieur, servi avec notre beurre fumé et une touche de fleur de sel.",
    price: 6,
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Farine de blé",
      "Levain naturel",
      "Beurre fumé",
      "Fleur de sel",
    ],
  },

  "oeufs-mayonnaise": {
    name: "Œufs mayonnaise",
    category: "À partager",
    description: "Ciboulette, huile d'olive",
    longDescription:
      "Des œufs fermiers accompagnés d'une mayonnaise maison légère, de ciboulette fraîche et d'une huile d'olive fruitée.",
    price: 8,
    image:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Œufs fermiers",
      "Mayonnaise maison",
      "Ciboulette",
      "Huile d'olive",
    ],
  },

  "champignons-rotis": {
    name: "Champignons rôtis",
    category: "À partager",
    description: "Ail noir, persil",
    longDescription:
      "Des champignons généreusement rôtis, relevés par l'intensité de l'ail noir et la fraîcheur du persil.",
    price: 12,
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Champignons",
      "Ail noir",
      "Persil frais",
      "Huile d'olive",
    ],
  },

  "poisson-du-jour": {
    name: "Poisson du jour",
    category: "Les assiettes",
    description: "Beurre citronné, herbes fraîches",
    longDescription:
      "Une pièce de poisson sélectionnée selon les arrivages, délicatement cuite et accompagnée d'un beurre citronné et d'herbes fraîches.",
    price: 22,
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Poisson du jour",
      "Beurre",
      "Citron",
      "Herbes fraîches",
    ],
  },

  "volaille-fermiere": {
    name: "Volaille fermière",
    category: "Les assiettes",
    description: "Jus court, légumes rôtis",
    longDescription:
      "Une volaille fermière tendre et dorée, servie avec son jus court et une sélection de légumes rôtis de saison.",
    price: 24,
    image:
      "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Volaille fermière",
      "Légumes de saison",
      "Jus de volaille",
      "Herbes",
    ],
  },

  risotto: {
    name: "Risotto",
    category: "Les assiettes",
    description: "Légumes de saison, parmesan",
    longDescription:
      "Un risotto crémeux préparé minute avec des légumes de saison et généreusement terminé au parmesan.",
    price: 19,
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Riz arborio",
      "Légumes de saison",
      "Parmesan",
      "Bouillon maison",
    ],
  },

  "tarte-fine-aux-pommes": {
    name: "Tarte fine aux pommes",
    category: "Pour finir",
    description: "Pommes caramélisées, crème crue",
    longDescription:
      "Une fine pâte croustillante garnie de pommes doucement caramélisées et accompagnée d'une crème crue délicatement acidulée.",
    price: 9,
    image:
      "https://images.unsplash.com/photo-1562007908-17c67e878c88?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Pommes",
      "Pâte feuilletée",
      "Sucre",
      "Crème crue",
    ],
  },

  "mousse-chocolat-noir": {
    name: "Mousse chocolat noir",
    category: "Pour finir",
    description: "Chocolat 70 %, fleur de sel",
    longDescription:
      "Une mousse aérienne au chocolat noir 70 %, équilibrée par quelques cristaux de fleur de sel.",
    price: 9,
    image:
      "https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Chocolat noir 70 %",
      "Œufs",
      "Crème",
      "Fleur de sel",
    ],
  },

  "fromages-affines": {
    name: "Fromages affinés",
    category: "Pour finir",
    description: "Sélection du moment",
    longDescription:
      "Une sélection de fromages affinés choisis selon les producteurs et les arrivages du moment.",
    price: 11,
    image:
      "https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&w=1800&q=90",
    ingredients: [
      "Sélection de fromages",
      "Pain au levain",
      "Beurre",
      "Condiments",
    ],
  },
};

type Dish = (typeof dishes)[keyof typeof dishes];

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default function DishPage({ params }: Props) {
  const { id } = use(params);

  const dish = dishes[id as keyof typeof dishes];

  if (!dish) {
    return <NotFound />;
  }

  return <DishContent dish={dish} id={id} />;
}

function DishContent({
  dish,
  id,
}: {
  dish: Dish;
  id: string;
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const addToOrder = () => {
    const stored = localStorage.getItem("restaurant-order");

    const order = stored ? JSON.parse(stored) : [];

    const existing = order.find(
      (item: { id: string }) => item.id === id
    );

    let updatedOrder;

    if (existing) {
      updatedOrder = order.map(
        (item: { id: string; quantity: number }) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item
      );
    } else {
      updatedOrder = [
        ...order,
        {
          id,
          name: dish.name,
          price: dish.price,
          image: dish.image,
          quantity,
        },
      ];
    }

    localStorage.setItem(
      "restaurant-order",
      JSON.stringify(updatedOrder)
    );

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 1800);
  };

  return (
    <main className="min-h-screen bg-white text-neutral-950">
      {/* NAVIGATION */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8 md:px-10 lg:px-12">
        <Link
          href="/menu"
          className="group flex items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Retour à la carte
        </Link>

        <Link
          href="/order"
          className="group flex items-center gap-2 rounded-full border border-neutral-200 px-4 py-2.5 text-sm transition hover:border-neutral-950"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Ma commande</span>
        </Link>
      </header>

      {/* MAIN */}
      <section className="mx-auto max-w-7xl px-6 pb-24 pt-8 md:px-10 lg:px-12 lg:pt-12">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          
          {/* LEFT : IMAGE + CAPTION */}
          <div>
            <div className="group relative overflow-hidden rounded-[1.75rem]">
              <img
                src={dish.image}
                alt={dish.name}
                className="aspect-[4/3] h-auto w-full object-cover transition duration-[1200ms] group-hover:scale-105"
              />
            </div>

            {/* TEXT UNDER IMAGE */}
            <div className="mt-6 border-t border-neutral-200 pt-5">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-neutral-400">
                    {dish.category}
                  </p>

                  <h2 className="mt-2 text-xl font-medium tracking-[-0.03em]">
                    {dish.name}
                  </h2>
                </div>

                <span className="text-lg font-medium">
                  {dish.price} €
                </span>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-400">
                {dish.description}
              </p>
            </div>
          </div>

          {/* RIGHT : INFORMATION */}
          <div className="lg:pt-8 lg:pl-8">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400">
              La carte · {dish.category}
            </p>

            <h1 className="mt-5 text-5xl font-semibold leading-[0.9] tracking-[-0.07em] sm:text-6xl lg:text-7xl">
              {dish.name}
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-7 text-neutral-400">
              {dish.description}
            </p>

            <div className="my-10 h-px bg-neutral-200" />

            <p className="max-w-xl text-base leading-8 text-neutral-600">
              {dish.longDescription}
            </p>

            {/* INGREDIENTS */}
            <div className="mt-10">
              <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400">
                Composition
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {dish.ingredients.map((ingredient) => (
                  <span
                    key={ingredient}
                    className="rounded-full border border-neutral-200 px-4 py-2 text-xs text-neutral-600"
                  >
                    {ingredient}
                  </span>
                ))}
              </div>
            </div>

            {/* PRICE */}
            <div className="mt-12 flex items-end justify-between border-b border-neutral-200 pb-6">
              <span className="text-xs uppercase tracking-[0.2em] text-neutral-400">
                Prix unitaire
              </span>

              <span className="text-3xl font-medium tracking-[-0.04em]">
                {dish.price} €
              </span>
            </div>

            {/* ORDER */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {/* QUANTITY */}
              <div className="flex h-14 items-center justify-between rounded-full border border-neutral-200 px-2 sm:w-36">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-neutral-100"
                  aria-label="Diminuer la quantité"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <span className="text-sm font-medium">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) => current + 1)
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-neutral-100"
                  aria-label="Augmenter la quantité"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* ADD */}
              <button
                type="button"
                onClick={addToOrder}
                className={`group flex h-14 flex-1 items-center justify-center gap-3 rounded-full text-sm font-medium transition-all duration-300 ${
                  added
                    ? "bg-neutral-800 text-white"
                    : "bg-neutral-950 text-white hover:bg-neutral-800"
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    Ajouté à la commande
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Ajouter · {(dish.price * quantity).toFixed(2)} €
                  </>
                )}
              </button>
            </div>

            {/* ORDER LINK */}
            {added && (
              <Link
                href="/order"
                className="mt-4 flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-neutral-400 transition hover:text-neutral-950"
              >
                Voir ma commande
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* DETAILS */}
      <section className="border-y border-neutral-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-neutral-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="px-6 py-8 md:px-10">
            <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-400">
              Préparation
            </p>

            <p className="mt-2 text-sm">
              Préparé sur place
            </p>
          </div>

          <div className="px-6 py-8 md:px-10">
            <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-400">
              Saison
            </p>

            <p className="mt-2 text-sm">
              Selon les arrivages
            </p>
          </div>

          <div className="px-6 py-8 md:px-10">
            <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-400">
              Allergènes
            </p>

            <p className="mt-2 text-sm">
              Demandez à notre équipe
            </p>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:px-10 lg:px-12">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-neutral-400">
              La carte du moment
            </p>

            <p className="mt-2 text-sm text-neutral-500">
              Découvrez les autres créations de notre cuisine.
            </p>
          </div>

          <Link
            href="/menu"
            className="group flex w-fit items-center gap-3 rounded-full border border-neutral-200 px-6 py-3.5 text-sm font-medium transition hover:border-neutral-950"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            Retour à la carte
          </Link>
        </div>
      </section>
    </main>
  );
}

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 text-neutral-950">
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">
          404
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em]">
          Plat introuvable
        </h1>

        <p className="mt-4 text-sm text-neutral-500">
          Ce plat ne fait pas partie de notre carte actuelle.
        </p>

        <Link
          href="/menu"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm text-white transition hover:bg-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la carte
        </Link>
      </div>
    </main>
  );
}