import type { Metadata } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import { Anton, Poppins } from "next/font/google";
import { resolveLocale, LOCALE_HEADER } from "@/lib/nubi/i18n/config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nubi.bj"),
  title: {
    default: "NUBI — Bar · Restaurant · Nightlife à Cotonou",
    template: "%s · NUBI",
  },
  description:
    "NUBI est une expérience nocturne premium à Cotonou : gastronomie, cocktails signatures et vie nocturne dans un univers élégant et immersif.",
};

/* Le TTF local est un export incomplet : 132 glyphes sur 235 sont vides, dont
   tous les accented latins (é è à ç ô î û É È) ainsi que « » et ·. Leur entrée
   cmap existe pourtant, donc sans unicode-range le navigateur puise dans ces
   contours nus et le caractère disparaît au lieu de tomber sur Poppins. */
const revolve = localFont({
  src: "../../public/revolve.ttf",
  variable: "--font-revolve",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0020-007E, U+00AD, U+00B0, U+2013-2014, U+2018-2019, U+201C-201D, U+2044, U+2212, U+2215",
    },
  ],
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  /* La langue est posée par le middleware : le layout racine est le seul
     à tenir la balise <html>, et il ne voit pas les params de [locale]. */
  const locale = resolveLocale((await headers()).get(LOCALE_HEADER));

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${revolve.variable} ${poppins.variable} ${anton.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
