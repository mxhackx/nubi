import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Poppins } from "next/font/google";
import { NUBI, SITE_DESCRIPTION, SITE_NAME, SITE_ORIGIN } from "@/lib/nubi/site";
import "./globals.css";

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
    creator: "@nubi.bar",
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "nightlife",
};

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${revolve.variable} ${poppins.variable}`}

      suppressHydrationWarning
    >
      <head>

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
