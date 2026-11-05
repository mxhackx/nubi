import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Anton, Playfair_Display, Poppins } from "next/font/google";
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

/* LA CHAÎNE D'ÉCRITURE — CREATORS TYPE MÈNE, REVOLVE RESTE POUR LA MARQUE
   (2026-10-29, soir).

   La même journée du 22-10 avait vu le display passer à Creators Type — la
   police que le brief réclamait depuis le début — puis revenir à Revolve le
   soir (« remet revolve »). Le 2026-10-29 la bascule est rejouée sur le même
   fichier (« remplace revolve par Creators Display ») : `--font-display`
   commence par `"Creators Type"` et Revolve en sort ; Poppins ferme la
   chaîne (elle se lit dans `globals.css`).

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

   Creators Type mène le titre depuis le 2026-10-29 ; Poppins dessine ce que
   la démo ne trace pas — accents, chiffres, ponctuation.

   REVOLVE REVIENT, MAIS POUR LA MARQUE SEULE (« sur la boîte de nuit met
   revolve. la petite animation de l'accueil aussi. ainsi que le loading. »,
   le même soir). Elle est rechargée par `localFont` sous `--font-revolve`,
   et `--font-enseigne` (`globals.css`) la fait passer devant Poppins pour
   trois moments seulement : le mot du porche, le nom sur `/loading`, et
   tout le display de `/club`. Le reste du site garde Creators Type. Son
   fichier est amputé comme celui de Creators — Revolve dessine l'ASCII et
   compose ses accents ; d'où Poppins en second.

   Le nom de la classe — `font-revolve` — reste : ~80 usages dans 20 fichiers
   pour un gain purement nominatif. Ce qu'elle rend se lit dans
   `--font-display` (`globals.css`), pas dans son nom. La marque, elle, passe
   par `font-enseigne` — un nom qui dit ce qu'elle sert.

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

/* La police des titres de l'accueil (2026-11-04) : une serif qui porte tous
   les caractères du français — Creators Type n'a que l'ASCII, et ses accents
   tombaient sur Poppins au milieu des mots. */
const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-titre",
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
      className={`${revolve.variable} ${poppins.variable} ${anton.variable} ${playfair.variable}`}
    >
      <head>
        {/* Creators Type mène le display depuis le 2026-10-29 et se charge par
            sa `@font-face` de `globals.css` — rien à précharger ici : le
            navigateur ne la demande qu'au premier titre qu'elle sert, et son
            `unicode-range` ne réclame que l'ASCII qu'elle dessine. */}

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
