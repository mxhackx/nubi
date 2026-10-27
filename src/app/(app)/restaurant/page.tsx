import Image from "next/image";
import Link from "next/link";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { Display, Eyebrow } from "../components/nubi-ui";

/* LOI DU 2026-10-27 (« mets une page "À bientôt" au lieu du restaurant
   gastronomique ») : la table gastronomique n'ouvre pas encore, et sa page
   faisait déjà comme si elle servait — trois gestes, une galerie, sa carte.
   La page le dit maintenant. Elle garde la portée `nubi-table` pour que le
   chrome (header, déroulant, pied) reste à la couleur du lieu.

   Aucune écriture n'est peinte sur la photographie, et aucune écriture n'est
   figée : `Display` pose `text-ivoire` et la portée `.nubi-jour` rend ce
   jeton à l'encre. C'est la convention des pages de jour.

   COMPOSITION DU MÊME JOUR, après première mesure : la page était une colonne
   de texte surmontant une image pleine largeur. À 1 440 × 900, l'écran ne
   montrait que le texte — la moitié droite de la scène restait blanche et la
   salle ne se voyait qu'en descendant. Les deux se regardent donc côte à
   côte : l'aveu à gauche, la salle à droite, la droite remplissant la hauteur
   de l'écran jusqu'au pied de la page. Sous 1 024, la colonne se reforme et
   la photographie reprend toute la largeur, bord à bord.

   L'ancienne page est archivée à côté, dans `page.tsx.avant-bientot-27-10` :
   rien n'est supprimé, tout est rejouable quand le service ouvrira. */

const PORTE =
  "nubi-bouton inline-flex items-center px-8 py-4 text-[10px] font-medium uppercase tracking-[0.22em]";

const PORTE_FRUSTE =
  "nubi-bouton nubi-bouton-fruste inline-flex items-center px-8 py-4 text-[10px] font-medium uppercase tracking-[0.22em]";

export default function RestaurantBientotPage() {
  return (
    <main className="nubi-jour nubi-table bg-blanc text-encre">
      <section className="nubi-shell grid min-h-[calc(100dvh-88px)] gap-14 py-20 md:py-28 lg:grid-cols-2 lg:gap-16 lg:py-0">
        <div className="flex max-w-2xl flex-col justify-center">
          <Eyebrow tone="or" className="mb-8">
            NUBI · Restaurant gastronomique
          </Eyebrow>

          {/* L'échelle des pages secondaires : 104 px à 1440, 52 sous 640
              (loi du 2026-10-22). Un seul ton : le titre ne se peint pas de
              deux couleurs. */}
          <Display
            as="h1"
            className="text-[52px] tracking-[-0.035em] sm:text-[64px] md:text-[86px] lg:text-[104px]"
          >
            Bientôt
            <br />
            à table.
          </Display>

          <p className="mt-10 max-w-lg text-[16px] leading-8 text-ivoire/70">
            Le restaurant gastronomique du <span className="font-revolve">NUBI</span>{" "}
            prépare son ouverture : sa carte, sa salle et son service ne sont
            pas encore servis. Les Terrasses et la boîte de nuit, elles,
            ouvrent leurs portes chaque soir.
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-5">
            <Link href="/terrasse" className={PORTE}>
              Les Terrasses
            </Link>

            <Link href="/club" className={PORTE_FRUSTE}>
              La boîte de nuit
            </Link>
          </div>
        </div>

        {/* La salle se montre sans rien promettre : l'image remplit sa
            colonne, aucun texte posé dessus. À 1 024 et au-dessus la cellule
            prend la hauteur de la rangée, donc celle de l'écran, et elle
            saigne jusqu'au bord droit de la fenêtre — les `-mx` annulent la
            gouttière de `nubi-shell` (24 / 40 / 64 px), jamais une mesure
            inventée. Sous 1 024, la photographie reprend toute la largeur,
            bord à bord, sous le texte. */}
        <div className="relative -mx-6 min-h-[340px] md:-mx-10 lg:ml-0 lg:-mr-16">
          <Image
            src={NUBI_IMAGES.evenementGrandeTable}
            alt="La grande table du NUBI, dressée pour le dîner"
            fill
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="nubi-photo nubi-crop-centre object-cover"
          />
        </div>
      </section>
    </main>
  );
}
