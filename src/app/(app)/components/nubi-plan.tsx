/* =========================================================
   LE PLAN — le fond des bandes « événements » et « univers »

   Ordre du 2026-10-29 : « tu vois le bas des events et des espaces,
   j'aimerais que tu fasses un fond pour que ça ressemble à une carte ».
   Les deux bandes finissaient sur un blanc nu d'une centaine de pixels ;
   il devient le plan du quartier, et la page respire une adresse.

   Ce que le dessin est : la côte atlantique sous le lieu, la route des
   Pêches qui la longe, trois chemins qui montent vers la ville, les
   toits qui bordent l'eau, et le trait pointillé d'une arrivée. Rien
   n'est nommé : une légende ferait un cartouche, pas un fond. Le seul
   signe plein est l'épingle du lieu.

   Pourquoi PAS une trame : la première version dessinait douze rues
   montantes et trois rangs d'îlots — mesurée à 1440, elle se lisait
   comme du papier quadrillé, pas comme une carte. Une carte se
   reconnaît à son IRRÉGULARITÉ : des pâtés qui ne font pas la même
   taille, des chemins qui s'arrêtent, un quai, une route qui courbe.
   Tout est donc tracé à la main, rien n'est généré.

   Il obéit à trois lois mesurées de la maison. Un : c'est du DÉCOR au
   sens de la palette — « ce qu'on lit est bleu », donc `text-or` ; depuis
   l'ordre du 2026-10-30 `or` vaut le violet d'écriture #8b17d4 sur le jour
   (le bleu #2f5f9e a été remplacé). Deux :
   pas de dégradé ni de masque — le plan se coupe net au bord de la
   bande, comme une carte imprimée se coupe à son cadre. Trois : des
   traits fins à `vector-effect: non-scaling-stroke` (la règle est dans
   `globals.css`), donc un pixel sur le téléphone comme sur le PC.

   Le repère est à x = 720, le milieu exact du dessin : en `slice`, le
   téléphone ne montre que le centre de la carte — l'épingle doit y être.
========================================================= */

export function PlanCotes() {
  return (
    <div
      aria-hidden="true"
      className="
        nubi-plan nubi-jour text-or
        pointer-events-none absolute inset-x-0 bottom-0 z-0
        h-[120px] select-none
        md:h-[172px]
      "
    >
      <svg
        viewBox="0 0 1440 172"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >

        {/* LA MER — la côte, deux sondes courtes, et le quai qui la coupe.
            Les sondes ne vont PAS d'un bord à l'autre : une ligne pleine
            largeur au bas du cadre se lirait comme un filet entre deux
            bandes, ce que la maison a retiré le 2026-10-28. */}
        <path
          d="M-2 146 C 200 140 340 150 540 144 C 700 139 860 147 1020 141 C 1200 136 1330 144 1442 138"
          strokeOpacity="0.36"
          strokeWidth="1.4"
        />
        <path
          d="M80 158 C 180 155 280 161 372 158"
          strokeOpacity="0.16"
        />
        <path
          d="M1060 154 C 1160 151 1260 157 1352 154"
          strokeOpacity="0.16"
        />
        <path
          d="M1108 148 L 1122 166"
          strokeOpacity="0.24"
        />

        {/* LA ROUTE DES PÊCHES — deux rives et son axe pointillé. */}
        <path
          d="M-2 108 C 240 104 420 111 660 106 C 900 101 1180 108 1442 104"
          strokeOpacity="0.3"
          strokeWidth="1.3"
        />
        <path
          d="M-2 116 C 240 112 420 119 660 114 C 900 109 1180 116 1442 112"
          strokeOpacity="0.3"
          strokeWidth="1.3"
        />
        <path
          d="M-2 112 C 240 108 420 115 660 110 C 900 105 1180 112 1442 108"
          strokeOpacity="0.18"
          strokeDasharray="8 7"
        />

        {/* LES CHEMINS — deux montent vers la ville, trois s'arrêtent :
            c'est le raccourci qui fait la carte et non le cadastre. */}
        <path
          d="M252 108 C 236 84 262 56 240 16"
          strokeOpacity="0.24"
        />
        <path
          d="M986 106 C 1014 82 992 50 1022 10"
          strokeOpacity="0.24"
        />
        <path
          d="M566 110 C 544 96 520 88 452 80"
          strokeOpacity="0.18"
        />
        <path
          d="M1244 108 C 1262 92 1302 86 1364 82"
          strokeOpacity="0.18"
        />
        <path
          d="M-2 60 C 120 58 190 64 252 84"
          strokeOpacity="0.16"
        />

        {/* L'ARRIVÉE — pas de trait pointillé : descendu depuis la ville il
            traversait un pâté, tracé depuis la route il se confondait avec
            elle. La double épingle dit déjà où l'on est ; une carte sobre
            n'a pas besoin de flèche. */}

        {/* LES PÂTÉS — huit, tous différents, jamais alignés sur deux
            rangées. Leurs faces suivent la route, d'où l'inclinaison. Un
            lavis à 5 % les asseoit : sans lui, des contours seuls lévitent
            au-dessus du blanc comme des cartes posées là. */}
        <g fill="currentColor" fillOpacity="0.05">
          <path d="M92 76 L 208 72 L 214 100 L 98 104 Z" strokeOpacity="0.2" />
          <path d="M300 78 L 414 74 L 418 104 L 304 110 Z" strokeOpacity="0.2" />
          <path d="M608 68 L 700 64 L 704 84 L 612 88 Z" strokeOpacity="0.18" />
          <path d="M764 64 L 880 60 L 884 82 L 768 86 Z" strokeOpacity="0.18" />
          <path d="M1044 70 L 1164 66 L 1168 96 L 1048 100 Z" strokeOpacity="0.2" />
          <path d="M330 30 L 456 24 L 460 52 L 334 58 Z" strokeOpacity="0.16" />
          <path d="M676 14 L 800 10 L 804 38 L 680 42 Z" strokeOpacity="0.16" />
          <path d="M1196 44 L 1318 40 L 1320 68 L 1198 72 Z" strokeOpacity="0.16" />
        </g>

        {/* Le front de mer : les toits entre la route et l'eau. */}
        <path d="M150 124 L 214 122 L 216 132 L 152 134 Z" strokeOpacity="0.16" />
        <path d="M412 122 L 470 120 L 472 131 L 414 133 Z" strokeOpacity="0.16" />
        <path d="M880 121 L 944 119 L 946 130 L 882 132 Z" strokeOpacity="0.16" />
        <path d="M1160 118 L 1224 116 L 1226 127 L 1162 129 Z" strokeOpacity="0.14" />

        {/* L'ÉPINGLE — le seul signe plein. L'anneau large dit « ici » ;
            c'est un cercle tracé, jamais une lueur. */}
        <circle cx="720" cy="107" r="19" strokeOpacity="0.22" />
        <circle cx="720" cy="107" r="11.5" strokeOpacity="0.7" strokeWidth="1.3" />
        <circle
          cx="720"
          cy="107"
          r="4.2"
          fill="currentColor"
          fillOpacity="1"
          stroke="none"
        />
      </svg>
    </div>
  );
}
