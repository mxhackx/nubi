import IntroSplash from "@/components/IntroSplash";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Hero from "@/components/Hero";
import Place from "@/components/Place";
import Events from "@/components/Events";
import Gallery from "@/components/Gallery";
import Reviews from "@/components/Reviews";
import FinalCta from "@/components/FinalCta";

export default function Home() {
  return (
    <>
      <IntroSplash />
      <SiteHeader />
      <main>
        <Hero />
        <Place />
        <Events />
        <Gallery />
        <Reviews />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
