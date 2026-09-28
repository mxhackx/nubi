"use client";

import { useEffect, useState } from "react";

import { fetchMenu } from "@/lib/nubi/api";
import { menuSections, type MenuSection } from "@/lib/nubi/menu";

/* /api/menu est la référence : le fichier statique ne sert que de premier
   rendu, le temps que la base réponde. */
export function useCarte() {
  const [sections, setSections] = useState<MenuSection[]>(menuSections);

  useEffect(() => {
    let alive = true;

    fetchMenu()
      .then((data) => {
        if (alive && data.length > 0) {
          setSections(data);
        }
      })
      .catch((cause: unknown) => {
        console.error("Carte indisponible, affichage de la version locale :", cause);
      });

    return () => {
      alive = false;
    };
  }, []);

  return sections;
}

export function findSectionIn(sections: MenuSection[], slug: string) {
  return sections.find((section) => section.slug === slug);
}

export function findItemIn(
  sections: MenuSection[],
  category: string,
  slug: string
) {
  const section = findSectionIn(sections, category);
  const item = section?.items.find((entry) => entry.slug === slug);

  if (!section || !item) {
    return null;
  }

  const items = sections.flatMap((entry) => entry.items);
  const index = items.findIndex(
    (entry) => entry.slug === slug && entry.sectionSlug === category
  );

  return {
    section,
    item,
    index,
    total: items.length,
    previous: items[(index - 1 + items.length) % items.length],
    next: items[(index + 1) % items.length],
  };
}
