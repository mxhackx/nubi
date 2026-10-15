import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { CarteItem } from "@/lib/carte";
import { cheminFiche, familleFiche } from "@/lib/carte";

/* =========================================================
   LA GRILLE DE LA CARTE

   La grille de nubi, rendue de jour : un seul filet entre les cartes, la
   photo en 3/4 (ou 4/5 sur une page de catégorie), le nom posé en bas de
   l'image sous un voile qui monte, et la flèche qui s'allume dans
   l'angle au passage de la main.

   Le filet est porté par les cartes, pas par le fond de la grille : un
   `gap-px` sur un fond de ligne laisse en effet un trou gris quand une
   rangée est incomplète — et dix-sept recettes en trois colonnes en
   laissent toujours un. Chaque cellule dessine donc son bord droit et sa
   base, la grille son bord gauche et son sommet : la ligne s'arrête où
   la carte s'arrête, et le blanc qui reste est du blanc.

   Le chemin de chaque fiche vient du catalogue (`cheminFiche`) : la
   grille ne devine pas sa section, elle la retrouve par l'identité du
   produit. C'est ce qui permet d'afficher les incontournables — deux
   verres, deux assiettes, mêlés — sans casser les liens.

   `decouvrir` reprend la barre de nubi sous la photo : un filet, «
   Découvrir » et la flèche qui glisse. Sur une page de catégorie, où
   toute la section est déroulée, cette barre dit que la fiche s'ouvre
   encore.

   Toujours aucun prix sur ces cartes : la carte imprimée remise en salle
   fait foi, et le site n'invente pas une grille tarifaire.
========================================================= */

export default function CarteGrille({
  items,
  colonnes = "lg:grid-cols-4",
  format = "aspect-[3/4]",
  tailles,
  decouvrir = false,
}: {
  items: CarteItem[];
  /** Littéral Tailwind complet — une classe calculée ne serait pas générée. */
  colonnes?: "lg:grid-cols-4" | "lg:grid-cols-3";
  format?: "aspect-[3/4]" | "aspect-[4/5]";
  tailles?: string;
  /** La barre « Découvrir » sous la photo, comme sur nubi. */
  decouvrir?: boolean;
}) {
  return (
    <ul
      className={`grid border-l border-t border-[var(--color-line)] sm:grid-cols-2 ${colonnes}`}
    >
      {items.map((item, index) => (
        <li key={item.slug} className="border-b border-r border-[var(--color-line)] bg-canvas">
          <Link
            href={cheminFiche(item.slug)}
            className={`group relative block overflow-hidden ${format}`}
          >
            <Image
              src={item.image}
              alt={item.alt}
              fill
              sizes={tailles ?? "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"}
              className="object-cover transition-transform duration-1000 ease-[var(--ease-nubi)] group-hover:scale-[1.06]"
            />

            {/* Le voile qui porte le nom, du bas vers le haut. Il est dense
                assez haut : les photos de cuisine ont des zones claires
                (un plat, une assiette blanche) qui mangeraient le texte. */}
            <span
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(0deg, var(--color-nuit) 10%, var(--veil-4) 42%, transparent 72%)",
              }}
            />

            <span className="absolute inset-x-0 bottom-0 block p-5 md:p-6">
              <span className="block text-[0.625rem] uppercase tracking-[0.2em] text-canvas/60">
                {familleFiche(item.slug)}
              </span>
              {/* Creators Type déborde de sa boîte : l'encre monte plus haut
                  que le line-box. Un `leading-none` ferait toucher cette
                  encre avec le filet de famille au-dessus — les deux points
                  de réserve sont pour elle. */}
              <span className="face-display mt-2.5 block text-[1.5rem] leading-[1.14] text-canvas md:text-[1.75rem]">
                {item.name}
              </span>
              <span className="mt-2.5 block max-w-[30ch] text-sm leading-relaxed text-canvas/70">
                {item.description}
              </span>
            </span>

            <span className="absolute right-4 top-4 flex size-9 items-center justify-center border border-canvas/25 text-canvas opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </span>

            {/* Le numéro de service, en bas à droite, discret. */}
            <span
              aria-hidden="true"
              className="absolute bottom-5 right-5 text-[0.625rem] tracking-[0.2em] text-canvas/50 tabular-nums"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </Link>

          {decouvrir && (
            <Link
              href={cheminFiche(item.slug)}
              className="group flex items-center justify-between gap-4 border-t border-[var(--color-line)] px-5 py-4 text-[0.625rem] font-medium uppercase tracking-[0.22em] text-ink-soft transition-colors duration-500 hover:text-ink"
            >
              Découvrir
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 text-wine transition-transform duration-500 group-hover:translate-x-1"
              />
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
