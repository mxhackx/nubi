import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

export const metadata: Metadata = {
  title: "NUBI",
  description: "NUBI — Cotonou",
};

const revolve = localFont({
  src: "../../public/revolve.ttf",
  variable: "--font-revolve",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={revolve.variable}>
      <body>{children}</body>
    </html>
  );
}
