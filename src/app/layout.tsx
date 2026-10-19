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
