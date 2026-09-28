/* Les métadonnées de référencement portent la langue : le titre et la
   description servis à Google et aux aperçus réseaux doivent correspondre
   à la langue de la page réellement ouverte. */

export const metaFr = {
  ogLocale: "fr_FR",
  title: "NUBI — Bar · Restaurant · Nightlife à Cotonou",
  template: "%s · NUBI",
  description:
    "NUBI est une expérience nocturne premium à Cotonou : gastronomie, cocktails signatures et vie nocturne dans un univers élégant et immersif.",
};

export type MetaText = typeof metaFr;

export const metaEn: MetaText = {
  ogLocale: "en_US",
  title: "NUBI — Bar · Restaurant · Nightlife in Cotonou",
  template: "%s · NUBI",
  description:
    "NUBI is a premium nighttime experience in Cotonou: fine dining, signature cocktails and nightlife inside an elegant, immersive world.",
};
