import type { Metadata, Viewport } from "next";
import { Anton, Poppins } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

/* Les trois visages de nubi, tels qu'ils sont servis en production :
   Anton porte les titres, Poppins fait tout le reste, Revolve n'existe
   que pour le lockup NUBI. Aucune serif : la maison n'en a pas. */

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-poppins",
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
      className={`${anton.variable} ${poppins.variable} ${revolve.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
