"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Leaf,
  MapPin,
  Plus,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { sections } from "@/data/menu";

type MenuItemData = (typeof sections)[number]["items"][number];

type OrderItem = MenuItemData & {
  quantity: number;
};

export default function MenuPage() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [addedItems, setAddedItems] = useState<string[]>([]);

  /*
   * On déduit directement le type depuis `sections`.
   *
   * Cela évite le problème TypeScript où `MenuItem[]`
   * devenait trop restrictif par rapport aux différents
   * plats présents dans les catégories.
   */
  const allItems = useMemo(
    () => sections.flatMap((section) => section.items),
    []
  );

  const selectedItem =
    selectedIndex !== null ? allItems[selectedIndex] : null;

  /*
   * Bloque le scroll de la page lorsque le viewer est ouvert.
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
   * Ouvre le viewer d'un plat.
   */
  const openDish = (item: MenuItemData) => {
    const index = allItems.findIndex(
      (menuItem) => menuItem.id === item.id
    );

    if (index !== -1) {
      setSelectedIndex(index);
    }
  };

  /*
   * Ferme le viewer.
   */
  const closeDish = () => {
    setSelectedIndex(null);
  };

  /*
   * Plat précédent.
   */
  const goToPrevious = () => {
    setSelectedIndex((current) => {
      if (current === null || allItems.length === 0) {
        return null;
      }

      return current === 0
        ? allItems.length - 1
        : current - 1;
    });
  };

  /*
   * Plat suivant.
   */
  const goToNext = () => {
    setSelectedIndex((current) => {
      if (current === null || allItems.length === 0) {
        return null;
      }

      return current === allItems.length - 1
        ? 0
        : current + 1;
    });
  };

  /*
   * Navigation clavier dans le viewer.
   */
  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDish();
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

  /*
   * Ajout d'un plat à la commande.
   */
  const addToOrder = (item: MenuItemData) => {
    const storedOrder = localStorage.getItem("restaurant-order");

    let currentOrder: OrderItem[] = [];

    try {
      currentOrder = storedOrder
        ? (JSON.parse(storedOrder) as OrderItem[])
        : [];
    } catch {
      currentOrder = [];
    }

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
      const updatedOrder: OrderItem[] = [
        ...currentOrder,
        {
          ...item,
          quantity: 1,
        },
      ];

      localStorage.setItem(
        "restaurant-order",
        JSON.stringify(updatedOrder)
      );
    }

    setAddedItems((current) =>
      current.includes(item.id)
        ? current
        : [...current, item.id]
    );

    setTimeout(() => {
      setAddedItems((current) =>
        current.filter((id) => id !== item.id)
      );
    }, 1200);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#171717]">
      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="relative min-h-[82svh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2400&q=90"
            alt="La cuisine NUBI"
            fill
            priority
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/10" />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        </div>

        <div className="relative z-10 flex min-h-[82svh] items-end">
          <div className="mx-auto w-full max-w-[1500px] px-6 pb-14 lg:px-12 lg:pb-20">
            <p className="mb-6 text-[10px] uppercase tracking-[0.42em] text-white/70">
              La carte · NUBI
            </p>

            <h1 className="max-w-6xl text-[21vw] font-semibold leading-[0.72] tracking-[-0.08em] text-white sm:text-[11rem] lg:text-[13rem]">
              MENU
            </h1>

            <div className="mt-12 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <p className="text-xl font-light leading-relaxed text-white lg:text-2xl">
                  À manger, à partager,
                  <br />
                  à savourer.
                </p>

                <p className="mt-5 max-w-lg text-sm leading-7 text-white/70">
                  Une cuisine généreuse inspirée du Bénin, du
                  littoral et de l'énergie NUBI.
                </p>
              </div>

              <a
                href="#carte"
                className="group flex w-fit items-center gap-4 border border-white/45 bg-white/10 px-6 py-4 text-[9px] uppercase tracking-[0.3em] text-white backdrop-blur-sm transition hover:bg-white hover:text-[#171717]"
              >
                Voir la carte

                <ArrowRight
                  size={14}
                  strokeWidth={1.2}
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          INTRO
      ====================================================== */}

      <section
        id="carte"
        className="mx-auto max-w-[1500px] px-6 py-28 lg:px-12 lg:py-36"
      >
        <div className="grid gap-16 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-[#171717]/40">
              01 — La cuisine
            </p>

            <div className="mt-10 flex items-center gap-3">
              <Leaf
                size={18}
                strokeWidth={1.2}
                className="text-[#B7A98F]"
              />

              <span className="text-xs uppercase tracking-[0.2em] text-[#171717]/50">
                Cuisine &amp; partage
              </span>
            </div>
          </div>

          <div>
            <h2 className="max-w-5xl text-4xl font-medium leading-[1.03] tracking-[-0.04em] md:text-6xl lg:text-8xl">
              Du bon.
              <br />
              Du généreux.
              <br />

              <span className="font-normal text-[#8F8170]">
                Du NUBI.
              </span>
            </h2>
          </div>
        </div>
      </section>

      {/* ======================================================
          STRIP
      ====================================================== */}

      <section className="border-y border-[#171717]/10 bg-[#FAFAFA]">
        <div className="mx-auto grid max-w-[1500px] md:grid-cols-3">
          {[
            "Produits sélectionnés",
            "Cuisine généreuse",
            "Carte évolutive",
          ].map((item, index) => (
            <div
              key={item}
              className={`flex items-center gap-5 px-6 py-7 lg:px-12 ${
                index !== 2
                  ? "border-b border-[#171717]/10 md:border-b-0 md:border-r"
                  : ""
              }`}
            >
              <span className="text-[9px] text-[#B7A98F]">
                0{index + 1}
              </span>

              <span className="text-[10px] uppercase tracking-[0.2em] text-[#171717]/65">
                {item}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ======================================================
          MENU
      ====================================================== */}

      <section className="mx-auto max-w-[1500px] px-6 py-28 lg:px-12 lg:py-40">
        <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-[#171717]/40">
              02 — À table
            </p>

            <h2 className="mt-5 text-5xl font-medium tracking-[-0.05em] md:text-7xl">
              La carte
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#171717]/50">
            Découvrez notre sélection. Chaque catégorie possède
            sa propre page avec l'ensemble des plats.
          </p>
        </div>

        <div className="space-y-32">
          {sections.map((section, index) => {
            /*
             * On ne montre que les 3 premiers plats
             * sur la page principale.
             */
            const visibleItems = section.items.slice(0, 3);

            return (
              <section key={section.slug}>
                {/* CATEGORY HEADER */}

                <div className="mb-10 flex flex-col gap-6 border-b border-[#171717]/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="mb-3 text-[9px] uppercase tracking-[0.35em] text-[#B7A98F]">
                      {section.number}
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                      <h3 className="text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                        {section.title}
                      </h3>

                      <span className="text-[9px] uppercase tracking-[0.3em] text-[#171717]/35">
                        {section.subtitle}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/menu/${section.slug}`}
                    className="group flex w-fit items-center gap-3 rounded-full border border-[#171717]/15 px-5 py-3 text-[9px] uppercase tracking-[0.24em] text-[#171717]/60 transition hover:border-[#171717] hover:bg-[#171717] hover:text-white"
                  >
                    Voir toute la catégorie

                    <ArrowRight
                      size={13}
                      strokeWidth={1.2}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </div>

                {/* CONTENT */}

                <div
                  className={`grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 ${
                    index % 2 === 1
                      ? "lg:grid-cols-[1.2fr_0.8fr]"
                      : ""
                  }`}
                >
                  {/* CATEGORY IMAGE */}

                  <div
                    className={`group relative min-h-[480px] overflow-hidden rounded-[2rem] ${
                      index % 2 === 1
                        ? "lg:order-2"
                        : ""
                    }`}
                  >
                    <Image
                      src={section.image}
                      alt={section.title}
                      fill
                      className="object-cover transition duration-1000 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                    <div className="absolute bottom-7 left-7 right-7">
                      <p className="text-[9px] uppercase tracking-[0.35em] text-white/60">
                        NUBI
                      </p>

                      <h4 className="mt-3 text-3xl font-medium text-white">
                        {section.subtitle}
                      </h4>
                    </div>
                  </div>

                  {/* FIRST 3 ITEMS */}

                  <div
                    className={`flex flex-col justify-center ${
                      index % 2 === 1
                        ? "lg:order-1"
                        : ""
                    }`}
                  >
                    {visibleItems.map((item) => {
                      const isAdded = addedItems.includes(
                        item.id
                      );

                      return (
                        <article
                          key={item.id}
                          className="group border-b border-[#171717]/10 py-7 first:pt-0"
                        >
                          <div className="flex gap-5">
                            {/* IMAGE */}

                            <button
                              type="button"
                              onClick={() => openDish(item)}
                              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-28 sm:w-28"
                            >
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover transition duration-700 group-hover:scale-110"
                              />
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-5">
                                <div>
                                  {/* NAME */}

                                  <button
                                    type="button"
                                    onClick={() => openDish(item)}
                                    className="text-left text-lg font-medium tracking-[-0.02em] transition hover:text-[#8F8170] sm:text-xl"
                                  >
                                    {item.name}
                                  </button>

                                  {/* DESCRIPTION */}

                                  <p className="mt-2 text-sm leading-6 text-[#171717]/45">
                                    {item.description}
                                  </p>
                                </div>

                                {/* PRICE */}

                                <span className="shrink-0 text-sm font-medium text-[#8F8170]">
                                  {item.price}
                                </span>
                              </div>

                              {/* ACTIONS */}

                              <div className="mt-5 flex items-center gap-6">
                                <button
                                  type="button"
                                  onClick={() => openDish(item)}
                                  className="group flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-[#171717]/40 transition hover:text-[#171717]"
                                >
                                  Voir

                                  <ArrowRight
                                    size={13}
                                    strokeWidth={1.2}
                                  />
                                </button>

                                <Link
                                  href={`/menu/plats/${item.slug}`}
                                  className="group flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-[#171717]/40 transition hover:text-[#171717]"
                                >
                                  Détails

                                  <ArrowRight
                                    size={13}
                                    strokeWidth={1.2}
                                  />
                                </Link>

                                <button
                                  type="button"
                                  onClick={() =>
                                    addToOrder(item)
                                  }
                                  className={`flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] ${
                                    isAdded
                                      ? "text-[#8F8170]"
                                      : "text-[#171717]/40"
                                  }`}
                                >
                                  <Plus
                                    size={13}
                                    strokeWidth={1.2}
                                  />

                                  {isAdded
                                    ? "Ajouté"
                                    : "Ajouter"}
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}

                    {/* ALL ITEMS */}

                    <Link
                      href={`/menu/${section.slug}`}
                      className="group mt-8 flex w-fit items-center gap-3 text-[9px] uppercase tracking-[0.28em] text-[#171717]/45 transition hover:text-[#171717]"
                    >
                      Découvrir tous les plats

                      <ArrowRight
                        size={14}
                        strokeWidth={1.2}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {/* ======================================================
          RESERVATION
      ====================================================== */}

      <section className="mx-auto max-w-[1500px] px-6 py-28 lg:px-12 lg:py-36">
        <div className="grid gap-16 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-[#171717]/40">
              04 — Réservation
            </p>

            <h2 className="mt-6 text-5xl font-medium leading-[0.95] tracking-[-0.05em] md:text-7xl lg:text-8xl">
              Votre table.
              <br />

              <span className="font-normal text-[#8F8170]">
                Votre moment.
              </span>
            </h2>

            <div className="mt-10 flex items-start gap-4">
              <MapPin
                size={17}
                strokeWidth={1.2}
                className="mt-1 text-[#B7A98F]"
              />

              <p className="text-sm leading-7 text-[#171717]/50">
                Route des Pêches
                <br />
                Cotonou, Cotonou
                <br />
                Bénin
              </p>
            </div>
          </div>

          <Link
            href="/reservation"
            className="group flex h-32 w-32 items-center justify-center rounded-full border border-[#171717]/20 transition hover:bg-[#171717] hover:text-white lg:h-40 lg:w-40"
          >
            <div className="text-center">
              <CalendarDays
                size={19}
                strokeWidth={1.2}
                className="mx-auto mb-3"
              />

              <span className="text-[8px] uppercase tracking-[0.2em]">
                Réserver
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* ======================================================
          DISH VIEWER
      ====================================================== */}

      {selectedItem && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111]/55 p-3 backdrop-blur-xl sm:p-6 lg:p-10"
          onClick={closeDish}
        >
          <div
            className="relative flex h-[94vh] w-full max-w-[1280px] flex-col overflow-hidden bg-white shadow-[0_30px_100px_rgba(0,0,0,0.28)] lg:h-[88vh] lg:flex-row"
            onClick={(event) => event.stopPropagation()}
          >
            {/* IMAGE */}

            <div className="relative h-[46%] min-h-[330px] w-full overflow-hidden bg-[#F4F4F4] lg:h-full lg:w-[58%]">
              <Image
                src={selectedItem.image}
                alt={selectedItem.name}
                fill
                priority
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />

              <div className="absolute bottom-7 left-7 sm:bottom-9 sm:left-9">
                <p className="text-[9px] uppercase tracking-[0.35em] text-white/55">
                  {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                  {String(allItems.length).padStart(2, "0")}
                </p>
              </div>

              {/* DESKTOP NAVIGATION */}

              <div className="absolute bottom-8 right-8 hidden gap-2 lg:flex">
                <button
                  type="button"
                  onClick={goToPrevious}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/15 text-white backdrop-blur-md transition hover:bg-white hover:text-[#171717]"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={goToNext}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/15 text-white backdrop-blur-md transition hover:bg-white hover:text-[#171717]"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* DETAILS */}

            <div className="relative flex h-[54%] min-h-0 w-full flex-col bg-white lg:h-full lg:w-[42%]">
              {/* TOP BAR */}

              <div className="flex shrink-0 items-center justify-between border-b border-[#171717]/10 px-6 py-5 sm:px-9">
                <span className="text-[9px] uppercase tracking-[0.3em] text-[#171717]/35">
                  La carte
                </span>

                <button
                  type="button"
                  onClick={closeDish}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#171717]/10 transition hover:bg-[#171717] hover:text-white"
                  aria-label="Fermer"
                >
                  <X size={15} strokeWidth={1.2} />
                </button>
              </div>

              {/* SCROLLABLE CONTENT */}

              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="px-6 py-8 sm:px-9 lg:px-12">
                  <span className="text-[9px] uppercase tracking-[0.35em] text-[#8F8170]">
                    Sélection NUBI
                  </span>

                  <h2 className="mt-6 text-4xl font-medium leading-[0.94] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                    {selectedItem.name}
                  </h2>

                  <div className="mt-7 text-2xl font-light">
                    {selectedItem.price}
                  </div>

                  <p className="mt-8 text-sm leading-7 text-[#171717]/55">
                    {selectedItem.description}
                  </p>

                  <div className="mt-10 border-t border-[#171717]/10 pt-8">
                    <p className="text-[9px] uppercase tracking-[0.3em] text-[#171717]/35">
                      À propos de l&apos;assiette
                    </p>

                    <p className="mt-4 text-sm leading-7 text-[#171717]/65">
                      {selectedItem.details}
                    </p>
                  </div>

                  <Link
                    href={`/menu/plats/${selectedItem.slug}`}
                    onClick={closeDish}
                    className="group mt-8 flex w-fit items-center gap-4 border-b border-[#171717]/20 pb-2 text-[9px] uppercase tracking-[0.28em]"
                  >
                    Découvrir le plat

                    <ArrowRight
                      size={14}
                      strokeWidth={1.2}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>

              {/* ADD TO ORDER */}

              <div className="shrink-0 border-t border-[#171717]/10 px-6 py-5 sm:px-9 lg:px-12">
                <button
                  type="button"
                  onClick={() => addToOrder(selectedItem)}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#171717] px-7 py-4 text-[9px] uppercase tracking-[0.25em] text-white transition hover:bg-[#8F8170]"
                >
                  <Plus size={15} />
                  Ajouter à la commande
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
