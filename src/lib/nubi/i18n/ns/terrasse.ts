/* =========================================================
   NUBI — Textes de la page Terrasse.

   Ton solaire et aéré : les titres display sont coupés ligne à ligne,
   chaque morceau gardant sa propre clé. Les libellés d'action communs
   (réserver, voir la carte) viennent de la dictionnaire partagée.
========================================================= */

export const terrasseFr = {
  /* --- Hero (le surtitre sert aussi au bandeau de réservation) --- */
  heroEyebrow: "NUBI · Cotonou · Terrasse",
  heroTitle: "Dehors.",
  heroAccent: "Au soleil.",
  heroLead:
    "Une terrasse ouverte sur la lumière, l'air marin et les longues journées de Cotonou.",
  heroLocation: "Cotonou",
  heroDiscover: "Découvrir",

  /* --- L'esprit de la terrasse --- */
  spiritEyebrow: "L'esprit de la terrasse",
  spiritIndexLabel: "Terrasse",
  spiritTitleOne: "Le soleil,",
  spiritTitleTwo: "le vent,",
  spiritTitleThree: "et le temps.",
  spiritKicker: "Une autre manière de vivre NUBI.",
  spiritParagraphOne:
    "La terrasse est pensée comme un espace de respiration. Une extension naturelle de NUBI où la lumière et la végétation prennent autant de place que la table.",
  spiritParagraphTwo:
    "On y vient pour déjeuner, prendre un verre, retrouver quelqu'un ou simplement profiter de cette sensation particulière d'être dehors.",

  /* --- Atmosphère --- */
  atmosphereLabel: "02 / Atmosphère",
  atmosphereTitle: "À ciel ouvert.",
  atmosphereEyebrow: "NUBI Terrasse",
  atmosphereLead:
    "Le ciel de Cotonou fait office de plafond. Une table, un verre, l'air qui circule, et la soirée qui s'installe sans qu'on l'annonce.",
  atmosphereAlt: "Table extérieure",

  /* --- Les moments de la soirée --- */
  momentsEyebrow: "Le soir à NUBI",
  momentsTitle: "Au fil",
  momentsAccent: "des heures.",
  momentsLead:
    "La terrasse change de visage à mesure que la soirée avance.",
  moment1Title: "18:00",
  moment1Label: "On s'installe",
  moment1Text:
    "Le ciel est encore clair, les premiers verres arrivent et la soirée prend place.",
  moment2Title: "Sunset",
  moment2Label: "Golden hour",
  moment2Text:
    "La lumière descend, les couleurs changent et la terrasse change de rythme.",
  moment3Title: "La nuit",
  moment3Label: "Après la tombée",
  moment3Text:
    "Les lumières baissent, la musique monte et la terrasse reste ouverte tard.",

  /* --- Rester un peu / l'expérience --- */
  momentLabel: "03 / Le moment",
  momentTitle: "Rester un peu.",
  momentPhotoAlt: "Moment sur la terrasse",
  experienceLabel: "04 / L'expérience",
  experienceTitle: "Pas besoin",
  experienceAccent: "de se presser.",
  experienceLead:
    "Une terrasse pensée pour les conversations qui s'étirent, les repas qui prennent leur temps et les couchers de soleil qu'on regarde jusqu'au bout.",

  /* --- Les couleurs relevées sur place --- */
  paletteEyebrow: "Les couleurs du lieu",
  paletteTitle: "Bleu,",
  paletteAccent: "violet, lumière.",
  paletteLead:
    "La palette de la terrasse n'a pas été inventée : elle est prélevée sur place, dans ses sols, ses chaises et ses plantes.",
  palette1Name: "Blanc",
  palette1Text: "Les surfaces lumineuses qui gardent la terrasse claire du matin au soir.",
  palette2Name: "Bleu",
  palette2Text: "Le ciel, la mer et les reflets frais qui accompagnent les longues journées.",
  palette3Name: "Violet",
  palette3Text: "La signature NUBI qui arrive au coucher du soleil et accompagne la nuit.",

  /* --- La journée autrement --- */
  dayEyebrow: "NUBI · Terrasse",
  dayTitle: "La soirée",
  dayAccent: "autrement.",
  dayLead:
    "De la première lumière du soir aux dernières lueurs du sunset, la terrasse accompagne chaque moment sans jamais imposer son rythme.",
  dayLink: "Voir aussi le restaurant",

  /* --- Fin de journée --- */
  eveningEyebrow: "Route des Pêches · Cotonou",
  eveningTitle: "La lumière dorée.",
  eveningLead:
    "Quand le soleil descend, la terrasse prend une autre couleur et les verres se lèvent.",
  eveningLink: "Découvrir la nuit",
  eveningAlt: "Fin de journée sur la terrasse",

  /* --- Bandeau de réservation --- */
  bannerTitle: "Le soleil",
  bannerAccent: "vous attend.",
  bannerLead:
    "Du petit déjeuner au golden hour, la terrasse NUBI vous garde une place dehors.",
};

export type TerrasseText = typeof terrasseFr;

export const terrasseEn: TerrasseText = {
  /* --- Hero (the eyebrow is reused by the reservation banner) --- */
  heroEyebrow: "NUBI · Cotonou · Terrace",
  heroTitle: "Outside.",
  heroAccent: "In the sun.",
  heroLead:
    "A terrace open to the light, the sea air and the long days of Cotonou.",
  heroLocation: "Cotonou",
  heroDiscover: "Discover",

  /* --- The spirit of the terrace --- */
  spiritEyebrow: "The spirit of the terrace",
  spiritIndexLabel: "Terrace",
  spiritTitleOne: "The sun,",
  spiritTitleTwo: "the wind,",
  spiritTitleThree: "and time.",
  spiritKicker: "Another way to live NUBI.",
  spiritParagraphOne:
    "The terrace is designed as a space to breathe — a natural extension of NUBI, where light and planting take as much room as the table.",
  spiritParagraphTwo:
    "You come to lunch, to have a drink, to meet someone, or simply for that particular feeling of being outside.",

  /* --- Atmosphere --- */
  atmosphereLabel: "02 / Atmosphere",
  atmosphereTitle: "Under open sky.",
  atmosphereEyebrow: "NUBI Terrace",
  atmosphereLead:
    "The Cotonou sky acts as the ceiling. A table, a glass, the air moving through, and the evening settling in without being announced.",
  atmosphereAlt: "Outdoor table",

  /* --- Moments of the evening --- */
  momentsEyebrow: "An evening at NUBI",
  momentsTitle: "As the",
  momentsAccent: "hours pass.",
  momentsLead: "The terrace changes face as the evening moves on.",
  moment1Title: "6 pm",
  moment1Label: "Settling in",
  moment1Text:
    "The sky is still bright, the first glasses arrive and the evening takes its place.",
  moment2Title: "Sunset",
  moment2Label: "Golden hour",
  moment2Text:
    "The light drops, the colours shift and the terrace changes rhythm.",
  moment3Title: "Nightfall",
  moment3Label: "After dark",
  moment3Text:
    "The lights go low, the music comes up and the terrace stays open late.",

  /* --- Staying a while / the experience --- */
  momentLabel: "03 / The moment",
  momentTitle: "Stay a while.",
  momentPhotoAlt: "A moment on the terrace",
  experienceLabel: "04 / The experience",
  experienceTitle: "No need",
  experienceAccent: "to hurry.",
  experienceLead:
    "A terrace made for conversations that stretch on, meals that take their time and sunsets watched to the very end.",

  /* --- Colours sampled on site --- */
  paletteEyebrow: "The colours of the place",
  paletteTitle: "Blue,",
  paletteAccent: "violet, light.",
  paletteLead:
    "The terrace palette wasn't invented — it was taken on site, from its floors, its chairs and its plants.",
  palette1Name: "White",
  palette1Text: "Bright surfaces that keep the terrace clear from morning to late evening.",
  palette2Name: "Blue",
  palette2Text: "Sky, sea and cool reflections that follow the long days.",
  palette3Name: "Violet",
  palette3Text: "The NUBI signature that appears at sunset and carries into the night.",

  /* --- The day, differently --- */
  dayEyebrow: "NUBI · Terrace",
  dayTitle: "The evening",
  dayAccent: "differently.",
  dayLead:
    "From the first evening light to the last glow of the sunset, the terrace follows every moment without ever imposing its rhythm.",
  dayLink: "Also see the restaurant",

  /* --- End of day --- */
  eveningEyebrow: "Route des Pêches · Cotonou",
  eveningTitle: "Golden light.",
  eveningLead:
    "As the sun goes down, the terrace takes on another colour and glasses are raised.",
  eveningLink: "Discover the night",
  eveningAlt: "End of day on the terrace",

  /* --- Reservation banner --- */
  bannerTitle: "The sun",
  bannerAccent: "is waiting for you.",
  bannerLead:
    "From breakfast to golden hour, the NUBI terrace keeps a place for you outside.",
};
