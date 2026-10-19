import type { Metadata } from "next";
import { Footer, Header } from "./components/restaurant-ui";
import { Grain } from "./components/nubi-ui";
import { BoutonWhatsApp } from "./components/nubi-flotte";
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
    <div className="flex min-h-screen flex-col bg-noir text-ivoire">
      <Grain />
      <NubiJauge />
      <NubiTraversee />
      <NubiOuverture />
      <BoutonWhatsApp />
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
