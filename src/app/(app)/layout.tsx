import type { Metadata } from "next";
import { Footer, Header } from "./components/restaurant-ui";
import { Grain } from "./components/nubi-ui";
import { ReservationRapide } from "./components/reservation-rapide";
import { pageMeta } from "@/lib/nubi/site";
import {
  NubiJauge,
  NubiOuverture,
  NubiTraversee,
} from "./components/nubi-ouverture";

/* Ce gabarit est celui de la page d'accueil autant que celui du reste du
   site : la page publique est un composant client, et Next ne lit
   `metadata` que dans un fichier serveur. C'est donc ici que l'accueil
   déclare son titre, son canonical et sa carte de partage. Les autres pages
   ont chacune un `layout.tsx` de segment qui fait la même chose.

   Le titre et la description n'étaient pas dupliqués ici par accident, mais
   leur duplication est ce qui rendait les onze pages identiques aux yeux
   d'un moteur : une valeur posée sur le gabarit de groupe écrase celle du
   gabarit racine et ne laisse à aucune page l'occasion de dire qui elle
   est.

   `pageMeta` renvoie un titre qui porte le moule « … · NUBI » avec lui : ce
   gabarit est l'ancêtre des dix autres pages, et un titre posé ici sans
   template le perdait pour toute la descendance. */
export const metadata: Metadata = pageMeta("accueil");

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="nubi-site flex min-h-screen flex-col bg-noir text-ivoire">
      <Grain />
      <NubiJauge />
      <NubiTraversee />
      <NubiOuverture />

      {/* La porte d'en haut : réserver sans descendre (ordre du 2026-10-29).
          Elle est montée ici, hors du `<main>`, parce que c'est du chrome :
          elle vit sur les onze pages et reprend la portée de celle qu'elle
          encadre. Le bandeau du haut porte la sienne tant qu'il est à
          l'écran ; elle ne prend le relais qu'après sa bande de 88 px. */}
      <ReservationRapide />

      <Header />

      {/* ORDRE DU 2026-10-30 — « met le footer en fond de la photo du hero »,
          rendu pour la page du restaurant gastronomique seul. Sur les routes
          que dit `PIEDS_SUR_PHOTO` (`chrome.ts`), le pied sort du flux et se
          cale au bord du bas de la page : c'est donc la photographie du
          fronton qui le traverse, comme elle traverse déjà le bandeau du haut
          depuis le 2026-10-29.

          Pour qu'il se cale LÀ, il lui faut un ancêtre positionné qui épouse
          exactement le corps de page — ni le `<div>` racine (il inclurait la
          réserve du bandeau et les calques d'ouverture), ni le `<main>` (il
          vit dans un autre fichier et le pied ne peut pas y être posé). La
          réserve et le pied sont donc emboîtés dans une colonne `relative`,
          et rien d'autre ne change : le pied reste APRES l'enfant, hors flux
          seulement sur les routes concernées, et `flex-1` tient toujours la
          page ouverte à la hauteur de l'écran. Sur les dix autres routes, le
          pied est en flux et cette boîte lui est transparente. */}
      <div className="relative flex flex-1 flex-col">
        <div className="flex-1">{children}</div>
        <Footer />
      </div>
    </div>
  );
}
