import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { Footer, Header } from "./components/restaurant-ui";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Restaurant · Cuisine et service",
  description: "Restaurant — une table vivante, une cuisine précise et un service attentif.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <div>
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
    </div>
  );
}
