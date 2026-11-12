import type { Metadata } from "next";
import { pageMeta } from "@/lib/nubi/site";
import { Eyebrow } from "../components/nubi-ui";
import { LivreDuMenu } from "./livre";

export const metadata: Metadata = pageMeta("menu");

/* =========================================================
   LE MENU — 2026-11-11

   ORDRE DU 2026-11-11 — « retire tous les plats cocktails et autre et
   stocke-les quelque part pour qu'on puisse revoir la mise en page […]
   comme un livre qui s'ouvre ».

   La page ne rend plus les feuilles de la carte papier. Toutes les
   références — plats, cocktails, vins, spiritueux, prix et descriptions —
   sont archivées telles quelles dans `src/lib/nubi/menu-archive.ts`. Ici,
   il ne reste que la charpente : une couverture qui s'ouvre, des chapitres
   et leurs rubriques, et les pages qui se tournent.

   La donnée du livre (couverture, chapitres, rubriques) vit dans
   `src/lib/nubi/menu-livre.ts`. Quand la maquette sera arrêtée, les items
   de l'archive reviendront sous ces titres, sans toucher au livre.
========================================================= */

export default function MenuPage() {
  return (
    <main className="nubi-jour min-h-screen bg-[#fbf7f2] text-encre">
      {/* L'EN-TÊTE */}
      <div className="mx-auto w-full max-w-[1400px] px-6 pb-12 pt-[152px] md:px-12 md:pb-16 md:pt-[184px]">
        <Eyebrow>Le menu</Eyebrow>

        <h1 className="mt-4 font-revolve uppercase leading-[0.95] text-encre">
          La carte <span className="text-or">complète.</span>
        </h1>

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl text-encre/70">
            Les six chapitres de la maison, de la table au bar : la braise, les
            cocktails, la cave et les signatures.
          </p>

          <p className="max-w-sm text-[11px] uppercase tracking-[0.24em] text-encre/40">
            Ouvrez le livre · tournez les pages
          </p>
        </div>
      </div>

      {/* LE LIVRE */}
      <div className="pb-20 md:pb-28">
        <LivreDuMenu />
      </div>
    </main>
  );
}
