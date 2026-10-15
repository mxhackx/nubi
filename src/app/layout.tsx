import type { Metadata, Viewport } from "next";
import { Open_Sans, Poppins } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

/* Trois visages servis, trois emplois, rien de plus : Open Sans tient les
   titres à toutes les tailles, Poppins fait tout le reste, et Revolve ne sert
   que le lockup NUBI — un logo ne se relit pas comme une phrase. Anton était
   servi pour des appels condensés qu'aucune page ne demande : retiré de la
   chaîne.

   Les titres ont eu trois visages selon l'écran — Revolve sur le poste fixe,
   Open Sans en dessous, puis une serif à fort contraste pour le seul poste
   fixe. Le retour est le même des deux côtés : le seuil de 1400 px ne règle
   plus que la mise en page, plus jamais l'écriture. Ce qui se joue à un seul
   endroit — `--font-titres` dans `globals.css`. */

const poppins = Poppins({
  subsets: ["latin"],
  /* Trois graisses, pas une de plus : le 300 n'était demandé par aucune page. */
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

/* Le visage des titres, des deux côtés du seuil, donc uniquement du 400 : un
   titre de la maison ne se bold pas. */
const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-open-sans",
  display: "swap",
});

const revolve = localFont({
  src: "../fonts/Revolve-Accents.ttf",
  variable: "--font-revolve",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NUBI — Bar, restaurant et nightlife à Cotonou",
    template: "%s · NUBI",
  },
  description:
    "NUBI, à Togbin sur la Route des Pêches : terrasses, cocktails signatures, table à partager et nuits qui s'étirent. Réservations, événements et privatisations.",
  metadataBase: new URL("https://nubibar.com"),
  openGraph: {
    title: "NUBI — Bar, restaurant et nightlife à Cotonou",
    description:
      "Une expérience nocturne premium où la gastronomie, les cocktails et le lifestyle fusionnent, dans un univers élégant et cinématographique.",
    images: ["/images/facade-nuit-large.webp"],
    locale: "fr_FR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      className={`${poppins.variable} ${openSans.variable} ${revolve.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
