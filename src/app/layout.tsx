import type { Metadata } from "next";
import localFont from "next/font/local";
import { Anton, Poppins } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NUBI — Bar · Restaurant · Nightlife à Cotonou",
    template: "%s · NUBI",
  },
  description:
    "NUBI est une expérience nocturne premium à Cotonou : gastronomie, cocktails signatures et vie nocturne dans un univers élégant et immersif.",
};

const revolve = localFont({
  src: "../../public/revolve.ttf",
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
      <body>{children}</body>
    </html>
  );
}
