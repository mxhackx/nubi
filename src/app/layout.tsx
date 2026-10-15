import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

/* Deux visages, deux emplois, rien de plus : Revolve tient les titres et le
   lockup NUBI, Poppins fait tout le reste. Anton était servi pour les appels
   condensés qu'aucune page ne demande — le fichier pèserait pour rien, il est
   retiré de la chaîne. Il n'y a pas de serif : la maison n'en a pas. */

const poppins = Poppins({
  subsets: ["latin"],
  /* Trois graisses, pas une de plus : le 300 n'était demandé par aucune page. */
  weight: ["400", "500", "600"],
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
    <html lang="fr" className={`${poppins.variable} ${revolve.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
