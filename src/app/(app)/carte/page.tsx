"use client";

import Link from "next/link";

import { Cta, PageHero, ReserveBanner, SectionHeading, UnderlineLink } from "../components/nubi-ui";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { itemHref, type MenuItem, type MenuSection } from "@/lib/nubi/menu";
import { findSectionIn, useCarte } from "./use-carte";

/* Les prix ne sont pas publiés en ligne : la carte complète est
   remise sur place, et l'admin les renseigne dans Menu/MenuItem.
   Chaque visuel mène à la fiche du produit. */

/* Une bande ne montre que cette partie de la section ; la suite des
   références se lit sur le site du bar. */
const SELECTION_LIMIT = 4;

/* LOI DU 2026-10-23 — « renomme toute la section en notre sélection de :
   cocktails, plats ». Les deux portes de bande s'appelaient toutes deux
   « Toute la section », mot pour mot : deux portes identiques sur la même
   page ne disent pas où elles mènent, elles disent seulement qu'il y a une
   suite. Elles nomment leur porte depuis ce jour — « Notre sélection de
   cocktails » (`/carte/cocktails`, 17 références) et « Notre sélection de
   plats » (`/carte/la-table`).

   Le libellé se dit « sélection » et non « carte » parce que la page entière
   est déjà la carte : une porte qui mène à la suite de la carte ne peut pas
   s'appeler « la carte », sous peine de se confondre avec « Voir toute la
   carte », qui est l'autre porte de la page et mène au site du bar. Ce
   deuxième lien reste intact : la page garde une porte interne par famille
   et une porte externe pour le tout.

   La maison dit la carte, jamais le menu ; « sélection » est le mot du panier
   (`carte/selection.tsx`), et les deux se recouvrent sans se contredire : la
   sélection du lieu est ce que le visiteur choisit, la sélection de la bande
   est ce que le lieu a retenu pour lui.

   Le libellé long se tient sur une ligne là où la place est mesurée :
   `lg:whitespace-nowrap`, évaluée à 1 024 — la tête de bande laisse 438 px à
   sa porte, pour 319 px de label sur une ligne. Sous `lg`, la plaque prend la
   rangée et le libellé casse en deux lignes (`NOTRE SÉLECTION DE / COCKTAILS`
   à 390, 64 px de haut contre 49) : c'est ce que fait une plaque pleine
   largeur, et les deux portes de la page le font à l'identique. */

/* L'ordre de visite du lieu : les terrasses d'abord, puis la salle, puis la
   piste — le même que sur l'accueil, dans le header et le pied de page.

   Reliquat du 2026-10-18 : la bande « Trois façons de vivre NUBI » a été
   retirée de cette page sur instruction (« retire les 3 univers de toutes les
   pages a part la page d'acceuil »). La donnée reste là, non affichée, parce
   qu'aucun contenu ne se supprime sans le mot de l'utilisateur : l'accueil et
   le pied de page la servent encore. */
const univers = [
  {
    number: "01",
    name: "Les terrasses",
    text: "Cocktails, lumière du jour et brunch les week-ends.",
    href: "/terrasse",
    image: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    number: "02",
    name: "Le restaurant gastronomique",
    text: "Une cuisine de produits, servie jusqu'à une heure du matin.",
    href: "/restaurant",
    image: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "03",
    name: "La boîte de nuit",
    text: "Le bar prend le relais jusqu'à trois heures du matin.",
    href: "/club",
    image: NUBI_IMAGES.salleNeonEscaliers,
  },
];

function CardList({ items }: { items: MenuItem[] }) {
  return (
    <div className="nubi-grille-plats grid grid-cols-2 gap-px border-y border-ivoire/10 bg-ivoire/10 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <Link
          key={item.slug}
          href={itemHref(item)}
          className="group relative overflow-hidden bg-noir"
        >
          <div className="aspect-[3/4] overflow-hidden">
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-1000 group-hover:scale-[1.06]"
            />
          </div>

          {/* ORDRE DU 2026-10-28 — « n'assombris pas les plats et autres sur le
              menu ». La nappe couvrait la TUILE ENTIÈRE (`inset-0`, `from-noir`
              au bord, `via-noir/25` à mi-course) : le plat se lisait sous une
              marée noire sur toute sa moitié basse, et jusqu'à 25 % de noir
              partout ailleurs. La loi de la maison est pourtant écrite depuis
              le 21-10 pour les heroes — une nappe qui tient un texte ne tient
              QUE ce texte. La protection descend donc DANS le bloc d'écriture :
              le dégradé devient son propre fond, il s'arrête où le texte
              commence, et son bandeau se règle tout seul à chaque largeur sans
              pourcentage à ressaisir (mesure du bloc : 126 px sur une tuile de
              405 à 1 440, 156 sur 266 à 768 et à 1 024). Le `pt` rendu au
              double du corps laisse la photo respirer au-dessus ; depuis le
              retrait de l'ombre locale (2026-10-29), la bande est la seule à
              porter l'écriture.
              Le plat se voit donc à sa valeur vraie sur les deux tiers hauts du
              cadre au bureau, et plus du tout noyé sous une nappe de page. */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-noir/85 via-noir/40 to-transparent p-4 pt-6 sm:p-5 sm:pt-14 md:p-6 md:pt-16">
            <h3 className="font-revolve text-xl leading-tight text-ivoire md:text-2xl">
              {item.name}
            </h3>

            <p className="mt-2 hidden text-[11px] leading-5 text-ivoire/60 sm:block">
              {item.description}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

/* Ce qui dépasse la sélection vit sur le site du bar. Le lien se parcourt
   dans l'onglet actuel : le visiteur revient en arrière pour retrouver la
   bande qu'il lisait, au lieu de voir la carte s'ouvrir à côté. */
function FullMenuLink({ section }: { section: MenuSection | undefined }) {
  if (!section || section.items.length <= SELECTION_LIMIT) return null;

  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <p className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/60 sm:block">
        {section.items.length} références sur la carte du bar
      </p>

      <UnderlineLink href={FULL_MENU_URL}>Voir toute la carte</UnderlineLink>
    </div>
  );
}

export default function CartePage() {
  const sections = useCarte();
  const cocktails = findSectionIn(sections, "cocktails");
  const table = findSectionIn(sections, "la-table");

  return (
    <main className="nubi-jour bg-blanc text-encre">
      {/* ORDRE DU 2026-10-28 — « met [la tablée] en fond du hero de La carte et
          trouve un moyen de faire en sorte que le contenu textuel soit centré
          et en haut mais pas trop haut ». Le cadre est celui de la table
          partagée, rendu dans sa partie haute (`table-partage-nuit`) ;
          `texte="haut"` centre le bloc et le pose sur la réserve de 144 px du
          cadre — 17 % mesurés à 1 440, soit sous le bandeau et loin du ciel du
          cadre. La bande qui protège l'écriture suit le bloc en haut, là où la
          photographie est déjà noire ; le marbre et les assiettes, au pied du
          cadre, gardent leurs valeurs vraies. */}
      <PageHero
        image={NUBI_IMAGES.tablePartageNuit}
        alt="Deux cocktails et deux fourchettes qui se croisent au-dessus de la table ronde de marbre du NUBI, dans le noir de la salle"
        eyebrow="La carte"
        title="Ce que nous"
        accent="servons."
        /* ORDRE DU 2026-10-28 (« retire "Dix huit ..." ») : le fronton de la
           carte ne dit plus le détail du service — la page EST la carte, et sa
           première bande de visuels le montre mieux qu'une phrase. Il porte
           donc l'eyebrow, le titre et la seule porte, centrée sous lui. */
        cta="Le lieu en images"
        ctaHref="/galerie"
        texte="haut"
        /* ORDRE DU 2026-10-28 (« retire la barre avec togbin et tout ») : la
           ligne de pied du fronton est retirée ici, mot pour mot. Elle ne
           disait que l'adresse et l'heure de service, et le pied de page de la
           maison les porte déjà sur toutes les routes — une ligne qui redit le
           pied au pied d'un fronton n'est pas une information, c'est un filet
           de plus sur la photographie. */
      />

      {/* =========================================================
          PLATS — ORDRE DU BRIEF DU 2026-10-27

          « Ordre : plats d'abord, puis cocktails. » La page se lit donc comme
          le service : on s'attable, on commande au milieu de la table, et le
          comptoir vient après. La bande du haut perd aussi le filet qui
          séparait les deux portées de blanc — elle sort du hero noir, c'est ce
          noir qui fait la couture.
      ========================================================= */}

      {/* La page se lit sur le blanc de la marque (`--nubi-blanc`, #eef3f7 —
          une lumière du jour, jamais un blanc pur) et cette bande garde CE
          même blanc : l'argent (#cdd8e2) est retiré du site, il ne reste
          plus que deux surfaces — le blanc de la marque et le noir des
          heroes. La séparation d'une portée à l'autre se fait donc par le
          filet, `border-t border-ivoire/10`, et par le blanc qu'il dessine,
          plus par une teinte de fond. `nubi-jour` retourne l'ivoire en encre,
          donc les écritures atténuées suivent tout seuls ; les cartes photos
          restent des cartes photos. */}
      <section className="relative px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell">
          <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Cuisine"
              title="À partager,"
              accent="sans compter."
              lead="Braisés, grillés et fritures : une cuisine généreuse qui se commande au milieu de la table."
            />

            <div className="flex flex-wrap gap-4">
              {table && (
                <Cta
                  href={`/carte/${table.slug}`}
                  variant="outline"
                  className="lg:whitespace-nowrap"
                >
                  Notre sélection de plats
                </Cta>
              )}

              {/* « L'univers restaurant » est RETIRÉ d'ici — ORDRE DU
                  2026-10-28 (« retire l'univers Restaurant au niveau de la
                  section plats sur la page de la carte »). La porte de
                  l'univers reste ouverte dans le bandeau du haut : le déroulant
                  « L'expérience » et le tiroir mobile la nomment tous les deux
                  (`experienceLinks`, dans `restaurant-ui.tsx`). La répéter à
                  chaque bande de carte ne faisait que partager l'attention de la
                  sélection. */}
            </div>
          </div>

          {table && <CardList items={table.items.slice(0, SELECTION_LIMIT)} />}

          <FullMenuLink section={table} />
        </div>
      </section>

      {/* =========================================================
          COCKTAILS
      ========================================================= */}

      <section className="border-t border-ivoire/10 px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell relative">
          <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Bar"
              title="Cocktails"
              accent="signatures."
              lead="Des recettes pensées comme des ambiances : fruitées, épicées, parfois crémeuses, toujours servies bien froides."
            />

            {cocktails && (
              <Cta
                href={`/carte/${cocktails.slug}`}
                variant="outline"
                className="lg:whitespace-nowrap"
              >
                Notre sélection de cocktails
              </Cta>
            )}
          </div>

          {cocktails && <CardList items={cocktails.items.slice(0, SELECTION_LIMIT)} />}

          <FullMenuLink section={cocktails} />
        </div>
      </section>

      {/* =========================================================
          TOUTES LES RUBRIQUES — la troisième bande
      ========================================================= */}

      {/* LOI DU 2026-10-21 : « j'aimerais aussi une troisieme section sur la
          page carte ». Les deux bandes du haut ne montrent que quatre
          références chacune : le visiteur lisait un extrait sans jamais
          rencontrer la carte entière, ni savoir combien de familles elle
          compte. La troisième bande est donc l'INDEX de la carte — une ligne
          par rubrique, son compte, sa porte.

          Aucun fait neuf n'y est écrit : le numéro, le titre, le sous-titre et
          le compte viennent de la même donnée que le reste de la page
          (`useCarte`, donc `/api/menu`, le fichier statique ne servant que de
          premier rendu). Les prix n'y figurent pas : la carte ne se publie
          pas, elle se remet en salle.

          Le rythme reste celui des deux bandes — filet du haut, `py-28` /
          `py-40`, grille de la maison — et pas de fond neuf : il reste deux
          surfaces sur ce site, le blanc de la marque et le noir des cadres
          photo. Une ligne de carte est une ligne de texte, pas un carreau. */}
      <section className="border-t border-ivoire/10 px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell">
          <div className="mb-14 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="La carte en entier"
              title="Toutes"
              accent="les rubriques."
              lead={`Les ${sections.length} familles du lieu, telles qu'elles sont dressées en salle.`}
            />

            <Cta href={FULL_MENU_URL} variant="outline">
              Voir toute la carte
            </Cta>
          </div>

          <ul className="border-t border-ivoire/10">
            {sections.map((section) => (
              <li key={section.slug}>
                <Link
                  href={`/carte/${section.slug}`}
                  className="group flex flex-col gap-3 border-b border-ivoire/10 py-7 sm:flex-row sm:items-baseline sm:gap-8"
                >
                  <span className="w-8 shrink-0 text-[10px] uppercase tracking-[0.25em] text-metal">
                    {section.number}
                  </span>

                  <span className="shrink-0">
                    <span className="block font-revolve text-2xl leading-none tracking-[-0.02em] text-ivoire transition-colors duration-500 group-hover:text-or md:text-3xl">
                      {section.title}
                    </span>

                    <span className="mt-2 block text-[11px] uppercase tracking-[0.18em] text-ivoire/50">
                      {section.subtitle}
                    </span>
                  </span>

                  <span className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60 sm:ml-auto sm:shrink-0">
                    {section.items.length} références
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* La carte se vérifie sur place : la sortie de page donne l'adresse,
          pas la réservation, déjà dans le header et dans le pied. */}
      <ReserveBanner
        eyebrow="NUBI · Cotonou"
        title="Le menu"
        accent="se goûte ici."
        lead="Adresse, horaires et service : tout est réuni pour venir le vérifier en personne."
        cta="Nous trouver"
        ctaHref="/contact"
      />
    </main>
  );
}
