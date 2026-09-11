"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Plus,
  Utensils,
  Wine,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const sections = [
  {
    number: "01",
    title: "À partager",
    subtitle: "Pour commencer",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=85",
    items: [
      {
        id: "pain-au-levain",
        name: "Pain au levain",
        description: "Beurre fumé, fleur de sel",
        price: "6 €",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=85",
      },
      {
        id: "oeufs-mayonnaise",
        name: "Œufs mayonnaise",
        description: "Ciboulette, huile d’olive",
        price: "8 €",
        image:
          "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=85",
      },
      {
        id: "champignons-rotis",
        name: "Champignons rôtis",
        description: "Ail noir, persil",
        price: "12 €",
        image:
          "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=85",
      },
    ],
  },
  {
    number: "02",
    title: "Les assiettes",
    subtitle: "Du marché",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85",
    items: [
      {
        id: "poisson-du-jour",
        name: "Poisson du jour",
        description: "Beurre citronné, herbes fraîches",
        price: "22 €",
        image:
          "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=500&q=85",
      },
      {
        id: "volaille-fermiere",
        name: "Volaille fermière",
        description: "Jus court, légumes rôtis",
        price: "24 €",
        image:
          "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=500&q=85",
      },
      {
        id: "risotto",
        name: "Risotto",
        description: "Légumes de saison, parmesan",
        price: "19 €",
        image:
          "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=500&q=85",
      },
    ],
  },
  {
    number: "03",
    title: "Pour finir",
    subtitle: "Une dernière note",
    image:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1400&q=85",
    items: [
      {
        id: "tarte-fine-aux-pommes",
        name: "Tarte fine aux pommes",
        description: "Pommes caramélisées, crème crue",
        price: "9 €",
        image:
          "https://images.unsplash.com/photo-1562007908-17c67e878c88?auto=format&fit=crop&w=500&q=85",
      },
      {
        id: "mousse-chocolat-noir",
        name: "Mousse chocolat noir",
        description: "Chocolat 70 %, fleur de sel",
        price: "9 €",
        image:
          "https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&w=500&q=85",
      },
      {
        id: "fromages-affines",
        name: "Fromages affinés",
        description: "Sélection du moment",
        price: "11 €",
        image:
          "https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&w=500&q=85",
      },
    ],
  },
];

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  image: string;
};

type OrderItem = MenuItem & {
  quantity: number;
};

export default function MenuPage() {
  const [addedItems, setAddedItems] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  /*
   * On transforme les 3 catégories en une seule liste.
   *
   * Résultat :
   *
   * 0  Pain au levain
   * 1  Œufs mayonnaise
   * 2  Champignons rôtis
   * 3  Poisson du jour
   * 4  Volaille fermière
   * 5  Risotto
   * 6  Tarte fine aux pommes
   * 7  Mousse chocolat noir
   * 8  Fromages affinés
   */
  const allItems = useMemo(
    () => sections.flatMap((section) => section.items),
    []
  );

  const selectedItem =
    selectedIndex !== null ? allItems[selectedIndex] : null;

  /*
   * Empêche le scroll de la page lorsque le viewer est ouvert.
   */
  useEffect(() => {
    if (selectedIndex === null) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedIndex]);

  /*
   * Navigation clavier.
   *
   * Échap       -> fermer
   * Flèche gauche -> plat précédent
   * Flèche droite -> plat suivant
   */
  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      }

      if (event.key === "ArrowLeft") {
        goToPrevious();
      }

      if (event.key === "ArrowRight") {
        goToNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex]);

  const openDish = (item: MenuItem) => {
    const index = allItems.findIndex(
      (menuItem) => menuItem.id === item.id
    );

    if (index !== -1) {
      setSelectedIndex(index);
    }
  };

  const closeDish = () => {
    setSelectedIndex(null);
  };

  const goToPrevious = () => {
    setSelectedIndex((current) => {
      if (current === null) return null;

      return current === 0 ? allItems.length - 1 : current - 1;
    });
  };

  const goToNext = () => {
    setSelectedIndex((current) => {
      if (current === null) return null;

      return current === allItems.length - 1 ? 0 : current + 1;
    });
  };

  const addToOrder = (item: MenuItem) => {
    const storedOrder = localStorage.getItem("restaurant-order");

    const currentOrder: OrderItem[] = storedOrder
      ? JSON.parse(storedOrder)
      : [];

    const existingItem = currentOrder.find(
      (orderItem) => orderItem.id === item.id
    );

    if (existingItem) {
      const updatedOrder = currentOrder.map((orderItem) =>
        orderItem.id === item.id
          ? {
              ...orderItem,
              quantity: orderItem.quantity + 1,
            }
          : orderItem
      );

      localStorage.setItem(
        "restaurant-order",
        JSON.stringify(updatedOrder)
      );
    } else {
      localStorage.setItem(
        "restaurant-order",
        JSON.stringify([
          ...currentOrder,
          {
            ...item,
            quantity: 1,
          },
        ])
      );
    }

    setAddedItems((current) => {
      if (current.includes(item.id)) {
        return current;
      }

      return [...current, item.id];
    });

    setTimeout(() => {
      setAddedItems((current) =>
        current.filter((id) => id !== item.id)
      );
    }, 1200);
  };

  return (
    <main className="min-h-screen bg-white text-neutral-950">
      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <section className="mx-auto max-w-7xl px-6 pt-8 md:px-10 lg:px-12">
        <Link
          href="/"
          className="group flex w-fit items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />

          Retour à l&apos;accueil
        </Link>
      </section>

      {/* ====================================================== */}
      {/* HERO */}
      {/* ====================================================== */}

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-14 md:px-10 md:pt-20 lg:px-12">
        <div className="grid items-end gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="pb-4">
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em] text-neutral-400">
              <span className="h-px w-8 bg-neutral-400" />

              La carte du moment
            </p>

            <h1 className="mt-6 text-[4.5rem] font-semibold leading-[0.82] tracking-[-0.08em] sm:text-[6.5rem] lg:text-[7.5rem]">
              Simple.
              <br />

              <span className="font-normal italic">
                Précise.
              </span>
            </h1>

            <div className="mt-10 flex max-w-md items-start gap-4">
              <Leaf className="mt-1 h-5 w-5 shrink-0 text-neutral-400" />

              <p className="text-base leading-7 text-neutral-500">
                Une cuisine libre, généreuse et instinctive. Notre
                carte évolue avec les saisons, les arrivages et
                l&apos;inspiration du moment.
              </p>
            </div>

            <div className="mt-12 flex items-center gap-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-neutral-200">
                <Utensils className="h-4 w-4 text-neutral-600" />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">
                  Cuisine maison
                </p>

                <p className="mt-1 text-sm text-neutral-600">
                  Produits frais · Carte évolutive
                </p>
              </div>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="group relative h-[480px] overflow-hidden rounded-[2rem] sm:h-[580px]">
            <Image
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=90"
              alt="Table de restaurant gastronomique"
              className="h-full w-full object-cover transition duration-1000 group-hover:scale-105"
              fill
              priority
            />

            <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/60">
                  Notre cuisine
                </p>

                <p className="mt-1 text-lg font-medium">
                  Du marché à l&apos;assiette
                </p>
              </div>

              <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs backdrop-blur-md">
                2026
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* INFO STRIP */}
      {/* ====================================================== */}

      <section className="border-y border-neutral-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-neutral-200 px-6 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-10 lg:px-12">
          <div className="flex items-center gap-4 py-7 md:px-8 md:first:pl-0">
            <span className="text-xs text-neutral-400">
              01
            </span>

            <span className="text-sm">
              Produits de saison
            </span>
          </div>

          <div className="flex items-center gap-4 py-7 md:px-8">
            <span className="text-xs text-neutral-400">
              02
            </span>

            <span className="text-sm">
              Cuisine entièrement maison
            </span>
          </div>

          <div className="flex items-center gap-4 py-7 md:px-8 md:last:pr-0">
            <span className="text-xs text-neutral-400">
              03
            </span>

            <span className="text-sm">
              Carte renouvelée régulièrement
            </span>
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* MENU */}
      {/* ====================================================== */}

      <section className="mx-auto max-w-7xl px-6 py-24 md:px-10 lg:px-12">
        <div className="space-y-32">
          {sections.map((section, index) => (
            <section key={section.title}>
              {/* CATEGORY HEADER */}
              <div className="mb-10 flex items-end justify-between border-b-2 border-neutral-950 pb-5">
                <div>
                  <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-neutral-400">
                    {section.number}
                  </p>

                  <h2 className="text-4xl font-semibold tracking-tighter sm:text-5xl">
                    {section.title}
                  </h2>
                </div>

                <span className="hidden text-xs uppercase tracking-[0.25em] text-neutral-400 sm:block">
                  {section.subtitle}
                </span>
              </div>

              {/* IMAGE + DISHES */}
              <div
                className={`grid gap-10 lg:grid-cols-[0.85fr_1.15fr] ${
                  index % 2 === 1
                    ? "lg:grid-cols-[1.15fr_0.85fr]"
                    : ""
                }`}
              >
                {/* CATEGORY IMAGE */}
                <div
                  className={`group relative h-105 overflow-hidden rounded-3xl ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={section.image}
                    alt={section.title}
                    className="h-full w-full object-cover transition duration-1000 group-hover:scale-105"
                    fill
                    priority
                  />

                  <div className="absolute inset-0 bg-linear-to-t from-black/25 to-transparent" />

                  <div className="absolute bottom-5 left-5">
                    <span className="rounded-full bg-white/90 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-800 backdrop-blur-sm">
                      {section.subtitle}
                    </span>
                  </div>
                </div>

                {/* DISHES */}
                <div
                  className={`flex flex-col justify-center ${
                    index % 2 === 1 ? "lg:order-1" : ""
                  }`}
                >
                  {section.items.map((item) => {
                    const isAdded = addedItems.includes(item.id);

                    return (
                      <div
                        key={item.id}
                        className="group border-b border-neutral-200 py-6 first:pt-0"
                      >
                        <div className="flex gap-4">
                          {/* SMALL IMAGE */}
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-24">
                            <Image
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                              priority
                              fill
                            />
                          </div>

                          {/* CONTENT */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <h3 className="text-base font-medium tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-1 sm:text-lg">
                                  {item.name}
                                </h3>

                                <p className="mt-1 text-sm leading-6 text-neutral-400">
                                  {item.description}
                                </p>
                              </div>

                              <strong className="shrink-0 text-sm font-medium">
                                {item.price}
                              </strong>
                            </div>

                            {/* ACTIONS */}
                            <div className="mt-4 flex items-center gap-2">
                              {/* VOIR */}
                              <button
                                type="button"
                                onClick={() => openDish(item)}
                                className="rounded-full border border-neutral-200 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-600 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                              >
                                Voir
                              </button>

                              {/* AJOUTER */}
                              <button
                                type="button"
                                onClick={() => addToOrder(item)}
                                className={`group/button flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-all ${
                                  isAdded
                                    ? "bg-neutral-800 text-white"
                                    : "bg-neutral-950 text-white hover:bg-neutral-800"
                                }`}
                              >
                                <Plus
                                  className={`h-3.5 w-3.5 transition-transform ${
                                    isAdded
                                      ? "rotate-45"
                                      : "group-hover/button:rotate-90"
                                  }`}
                                />

                                {isAdded
                                  ? "Ajouté"
                                  : "Ajouter"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <p className="mt-8 text-xs uppercase tracking-[0.2em] text-neutral-400">
                    Selon les arrivages
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>
      </section>

      {/* ====================================================== */}
      {/* ATMOSPHERE */}
      {/* ====================================================== */}

      <section className="mx-auto max-w-7xl px-6 pb-24 md:px-10 lg:px-12">
        <div className="grid gap-4 md:grid-cols-[1.3fr_0.7fr]">
          <div className="group relative h-[500px] overflow-hidden rounded-[2rem]">
            <Image
              src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1600&q=85"
              alt="Ambiance élégante d'un restaurant"
              className="h-full w-full object-cover transition duration-1000 group-hover:scale-105"
              fill
              priority
            />

            <div className="absolute inset-0 bg-black/20" />

            <div className="absolute bottom-8 left-8 text-white">
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/60">
                L&apos;expérience
              </p>

              <h3 className="mt-2 max-w-md text-3xl font-medium tracking-[-0.04em]">
                Prenez le temps de vous asseoir.
              </h3>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="group relative h-[242px] overflow-hidden rounded-[2rem]">
              <Image
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85"
                alt="Intérieur de restaurant"
                className="h-full w-full object-cover transition duration-1000 group-hover:scale-105"
                priority
                fill
              />
            </div>

            <div className="flex h-[242px] flex-col justify-between rounded-[2rem] bg-neutral-950 p-8 text-white">
              <Wine className="h-6 w-6 text-white/50" />

              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">
                  À table
                </p>

                <p className="mt-3 text-xl font-medium leading-7">
                  Une cuisine qui se partage, une soirée qui se prolonge.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* NOTE */}
      {/* ====================================================== */}

      <section className="border-y border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-10 lg:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-neutral-500">
              Carte susceptible d&apos;évoluer selon les arrivages.
            </p>

            <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
              Produits frais · Cuisine maison
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* CTA */}
      {/* ====================================================== */}

      <section className="mx-auto max-w-7xl px-6 py-24 md:px-10 lg:px-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-neutral-950 px-8 py-16 text-white sm:px-12 lg:px-16">
          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-white/40">
              Une table vous attend
            </p>

            <h2 className="mt-5 text-4xl font-medium tracking-[-0.05em] sm:text-6xl">
              Et si on dînait
              <br />

              <span className="font-normal italic text-white/70">
                ce soir ?
              </span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-6 text-white/50">
              Réservez votre table et venez découvrir la carte du
              moment.
            </p>

            <Link
              href="/book"
              className="group mt-10 flex w-fit items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-medium text-neutral-950 transition-all duration-300 hover:gap-4"
            >
              Réserver une table

              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />

          <div className="absolute -bottom-40 right-20 h-80 w-80 rounded-full border border-white/5" />
        </div>
      </section>

      {/* ====================================================== */}
      {/* DISH VIEWER */}
      {/* ====================================================== */}

      {/* ====================================================== */}
{/* DISH VIEWER */}
{/* ====================================================== */}

{selectedItem && selectedIndex !== null && (
  <div
    className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    onClick={closeDish}
  >
    {/* VIEWER */}
    <div
      className="relative h-[92vh] w-full max-w-6xl overflow-hidden rounded-4xl bg-white shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      {/* TOP BAR */}
      <div className="relative z-20 flex h-20 items-center justify-between border-b border-neutral-200 bg-white px-5 sm:px-8">
        {/* LEFT */}
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400">
            Carte
          </span>

          <span className="hidden h-4 w-px bg-neutral-200 sm:block" />

          <span className="text-sm text-neutral-500">
            {String(selectedIndex + 1).padStart(2, "0")}{" "}
            / {String(allItems.length).padStart(2, "0")}
          </span>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-2">
          {/* PREVIOUS */}
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="Plat précédent"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* NEXT */}
          <button
            type="button"
            onClick={goToNext}
            aria-label="Plat suivant"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* CLOSE */}
          <button
            type="button"
            onClick={closeDish}
            aria-label="Fermer"
            className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white transition hover:bg-neutral-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="h-[calc(92vh-80px)] overflow-y-auto">
        <div
          key={selectedItem.id}
          className="grid min-h-full lg:grid-cols-[1.05fr_0.95fr]"
        >
          {/* IMAGE */}
          <div className="relative min-h-[360px] bg-neutral-100 lg:min-h-[calc(92vh-80px)]">
            <Image
              src={selectedItem.image}
              alt={selectedItem.name}
              className="absolute inset-0 h-full w-full object-cover"
              fill
              priority
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {/* IMAGE INFO */}
            <div className="absolute bottom-8 left-6 right-6 text-white sm:left-8 sm:right-8">
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/60">
                Cuisine maison
              </p>

              <p className="mt-2 max-w-md text-sm leading-6 text-white/80">
                Une assiette préparée au moment du service,
                selon les produits disponibles.
              </p>
            </div>

            {/* MOBILE NAV */}
            <div className="absolute bottom-8 right-6 flex gap-2 lg:hidden">
              <button
                type="button"
                onClick={goToPrevious}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={goToNext}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* TEXT */}
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-neutral-400">
                Sélection du moment
              </p>

              <h2 className="mt-4 text-4xl font-semibold leading-[0.95] tracking-[-0.06em] sm:text-5xl xl:text-6xl">
                {selectedItem.name}
              </h2>

              <div className="mt-7 flex items-center gap-4">
                <span className="h-px w-10 bg-neutral-300" />

                <span className="text-xl font-medium">
                  {selectedItem.price}
                </span>
              </div>

              <p className="mt-8 max-w-lg text-base leading-7 text-neutral-500">
                {selectedItem.description}
              </p>

              <div className="my-9 border-t border-neutral-200" />

              {/* DESCRIPTION */}
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400">
                  L&apos;assiette
                </p>

                <p className="mt-4 max-w-lg text-sm leading-7 text-neutral-600">
                  Une préparation imaginée autour de produits
                  frais et de saison. Chaque élément est travaillé
                  avec précision afin de conserver le goût naturel
                  des produits.
                </p>
              </div>

              {/* TAGS */}
              <div className="mt-8">
                <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400">
                  Particularités
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-neutral-200 px-4 py-2 text-xs text-neutral-500">
                    Produits frais
                  </span>

                  <span className="rounded-full border border-neutral-200 px-4 py-2 text-xs text-neutral-500">
                    Cuisine maison
                  </span>

                  <span className="rounded-full border border-neutral-200 px-4 py-2 text-xs text-neutral-500">
                    Selon arrivage
                  </span>
                </div>
              </div>

              {/* META */}
              <div className="mt-9 grid grid-cols-2 border-y border-neutral-200 py-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                    Préparation
                  </p>

                  <p className="mt-2 text-sm">
                    Sur commande
                  </p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                    Allergènes
                  </p>

                  <p className="mt-2 text-sm">
                    Selon composition
                  </p>
                </div>
              </div>
            </div>

            {/* BOTTOM ACTIONS */}
            <div className="mt-10">
              <button
                type="button"
                onClick={() => addToOrder(selectedItem)}
                className={`group flex w-full items-center justify-center gap-3 rounded-full px-7 py-4 text-xs font-medium uppercase tracking-[0.15em] text-white transition ${
                  addedItems.includes(selectedItem.id)
                    ? "bg-neutral-700"
                    : "bg-neutral-950 hover:bg-neutral-800"
                }`}
              >
                <Plus
                  className={`h-4 w-4 transition-transform duration-300 ${
                    addedItems.includes(selectedItem.id)
                      ? "rotate-45"
                      : "group-hover:rotate-90"
                  }`}
                />

                {addedItems.includes(selectedItem.id)
                  ? "Ajouté à la commande"
                  : "Ajouter à la commande"}
              </button>

              {/* NAVIGATION */}
              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={goToPrevious}
                  className="group flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-neutral-400 transition hover:text-neutral-950"
                >
                  <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />

                  Précédent
                </button>

                <button
                  type="button"
                  onClick={goToNext}
                  className="group flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-neutral-400 transition hover:text-neutral-950"
                >
                  Suivant

                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
    </main>
  );
}
