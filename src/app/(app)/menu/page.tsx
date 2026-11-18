
import { MENU_COMPLET } from "@/lib/nubi/menu-archive";
import { HeroClair } from "../components/hero-clair";
import { BandeCarte, CarteNav, PorteDeCarte, titreAffiche, type Rubrique } from "../components/carte-sections";
import { NUBI_IMAGES } from "@/lib/nubi/images";

/* Les rubriques de la carte complète */

const RUBRIQUES: Rubrique[] = MENU_COMPLET.flatMap((rubrique) =>
  rubrique.feuilles.flatMap((feuille) =>
    feuille.groupes.map((groupe, index) => ({
      id: `${feuille.id}-${index}`,
      famille: rubrique.id as "food" | "drinks",
      titre: groupe.titre,
      sous: groupe.sous ?? feuille.entete,
      note: groupe.note,
      items: groupe.items,
    })),
  ),
);

const ONGLETS = RUBRIQUES.reduce<{ id: string; titre: string }[]>((liste, rubrique) => {
  const titre = titreAffiche(rubrique.titre);

  return liste.some((onglet) => onglet.titre === titre) ? liste : [...liste, { id: rubrique.id, titre }];
}, []);

export default function MenuPage() {
  return (
    <main className="nubi-jour min-h-screen bg-white text-encre">
      <HeroClair
        etiquette="Le menu"
        title="Notre"
        accent="menu."
        lead="La carte du NUBI en entier : la cuisine, les cocktails, les vins et les spiritueux. Prix en FCFA."
        image={NUBI_IMAGES.neonComptoir}
        alt="L'enseigne néon du NUBI Bar au-dessus du comptoir"
        principale={{ label: "Réserver une table", href: "/book" }}
        secondaire={{ label: "Voir la carte", href: "/carte" }}
      />

      <CarteNav onglets={ONGLETS} lien={{ href: "/carte", label: "La carte" }} />

      <div className="mx-auto w-full max-w-[1400px] px-6 pb-20 md:px-12 md:pb-28">
        {RUBRIQUES.map((rubrique, rang) => (
          <BandeCarte key={rubrique.id} rubrique={rubrique} rang={rang} />
        ))}

        <PorteDeCarte href="/book" label="Réserver une table" />
      </div>
    </main>
  );
}
