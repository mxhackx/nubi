import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource-variable/instrument-sans";
import "@fontsource/instrument-serif/index.css";
import "./globals.css";

/* Creators Type porte les titres, Revolve le seul lockup NUBI.
   Instrument Sans fait tout le reste : corps, labels, boutons. */
const creatorsType = localFont({
  src: "../fonts/CreatorsType-Demo.otf",
  variable: "--font-display",
  display: "swap",
});

const revolve = localFont({
  src: "../fonts/Revolve-Accents.ttf",
  variable: "--font-logo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NUBI — Bar, restaurant et nightlife à Cotonou",
  description:
    "NUBI, à Togbin sur la Route des Pêches : terrasses, cocktails signatures, table à partager et nuits qui s’étirent. Réservations, événements et privatisations.",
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
  themeColor: "#f7f2e9",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${creatorsType.variable} ${revolve.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
