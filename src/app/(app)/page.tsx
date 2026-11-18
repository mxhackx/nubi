"use client";

import { Fronton, Introduction } from "./accueil/fronton";
import { UneSoiree } from "./accueil/programme";
import { LaGalerie, LesAvis } from "./accueil/avis";
import { Venir, Privatisation, ReserverMaintenant, Frise } from "./accueil/venir";

export default function NubiHome() {
  return (
    <main className="nubi-jour relative isolate overflow-x-clip bg-blanc text-encre">

      <Fronton />
      <Introduction />
      <UneSoiree />
      <Privatisation />
      <LesAvis />
      <Frise />
      <LaGalerie />
      <Venir />
      <ReserverMaintenant />
    </main>
  );
}
