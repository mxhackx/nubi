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
