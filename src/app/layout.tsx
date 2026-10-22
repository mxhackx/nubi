import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Anton, Poppins } from "next/font/google";
import { NUBI, SITE_DESCRIPTION, SITE_NAME, SITE_ORIGIN } from "@/lib/nubi/site";
import "./globals.css";

/* Le gabarit racine ne porte que ce qui est vrai du site entier : l'origine
   absolue, le nom, le partage par défaut et la couleur d'interface. Tout ce
   qui distingue une page d'une autre — titre, description, canonical, visuel
   de la carte — vient de `src/lib/nubi/site.ts` et s'écrit dans le segment.

   `metadataBase` est la pièce qui manquait : sans elle, Next ne peut pas
   rendre une URL absolue, donc `og:image` et `og:url` ne sortent pas du
   HTML, et un lien partagé dans WhatsApp ou Instagram n'affiche aucune
   carte. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: `${NUBI.name} — ${NUBI.baseline} à Cotonou`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_ORIGIN }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_ORIGIN,
    siteName: SITE_NAME,
    locale: "fr_FR",
    title: `${NUBI.name} — ${NUBI.baseline} à Cotonou`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    creator: "@nubi.cotonou",
  },
  /* Le index/follow par défaut, et le noindex posé segment par segment sur
     ce qui ne regarde personne (`/admin`). */
  robots: {
    index: true,
    follow: true,
  },
  category: "nightlife",
};

/* La barre du navigateur prend la couleur du lieu : l'encre des fonds
   sombres, qui est aussi celle de l'ouverture. */
export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  colorScheme: "dark light",
};

/* LA CHAÎNE D'ÉCRITURE — REVOLVE MÈNE (état du 2026-10-22, soir).

   La même journée avait vu le display passer à Creators Type — la police que
   le brief réclamait depuis le début (voir la note de
   `.font-revolve` dans `globals.css`) et que Revolve rendait faute de fichier.
   Le fichier a été posé, la face déclarée, et le rendu n'a pas plu :
   « remet revolve ». `--font-display` est donc revenu sur `--font-revolve`.

   La face Creators n'est PAS déclarée par `next/font` : ce dernier ne sait
   pas poser de `unicode-range`, et il en faut un. Mesure sur
   `creators-type-demo.otf` (version « Free Demo », 62 glyphes) : les treize
   accents latins — É È À Ç Ù ê é ñ ø… — y existent dans la table de
   caractères, mais pointent tous sur le glyphe non accentué (`U+00E9` →
   glyphe `e`). Le rendu perd donc l'accent sans jamais tomber en repli :
   « L'expérience » s'écrivait « L'experience », « Événements » « Evenements ».
   Un `unicode-range` qui ne revendique que les glyphes réellement dessinés —
   les lettres ASCII, la virgule, le point, l'espace — rend l'accident
   impossible : le navigateur passe à la police suivante de `--font-display`.

   Revolve est chargée ici, et c'est elle qui mène aujourd'hui : display du
   titre, et porteuse d'accents pour Creators Type si l'essai est rejoué. La
   chaîne se lit dans `globals.css` (`--font-display` : revolve, poppins, sans
   repli), la face Creators et son `unicode-range` en tête de la même feuille.

   Le nom du jeton — `--font-revolve`, et la classe `font-revolve` qu'il
   porte — reste : ~80 usages dans 20 fichiers pour un gain purement
   nominatif. Ce que la classe rend se lit ici et dans `globals.css`, pas
   dans son nom.

   À savoir avant la publication : le fichier est sous licence « Personal Use
   Only » (`public/creators-type-license.txt`) et sa table est amputée. La
   version complète rendrait ses propres accents ; la chaîne n'aurait alors
   plus qu'à être raccourcie. */
const revolve = localFont({
  src: "../../public/revolve-accents.ttf",
  variable: "--font-revolve",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${revolve.variable} ${poppins.variable} ${anton.variable}`}
    >
      <head>
        {/* Le display est revenu à Revolve le 2026-10-22 (« remet revolve »),
            donc plus rien ne se précharge ici : `--font-display` (voir
            `globals.css`) ne nomme plus Creators Type, et un `preload` sur une
            police que la chaîne n'appelle pas serait 196 Ko demandés à chaque
            visite pour rien. La face `@font-face` et son `unicode-range`
            restent déclarées en tête de feuille de styles : l'essai se rejoue
            à une valeur de chaîne, pas à un fichier. */}

        {/* Le lieu ne s'ouvre qu'une fois par séance. Ce marquage court
            avant le premier tracé, donc le store d'encre n'apparaît
            jamais sur une revisite, un retour arrière ou un
            rechargement servi tout entier depuis le cache. Sans
            `sessionStorage` (navigation privée), rien n'est marqué :
            pas de cérémonie. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=sessionStorage;if(s.getItem("nubi-ouverture")==="1")throw 0;var n=performance.getEntriesByType("navigation")[0];if(n&&(n.type==="back_forward"||n.type==="back_forward_reload"))throw 0;s.setItem("nubi-ouverture","1");document.documentElement.setAttribute("data-nubi-ouverture","1");}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
