import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/sections/Hero";
import { Philosophy } from "@/components/sections/Philosophy";
import { Programs } from "@/components/sections/Programs";
import { BeltJourney } from "@/components/sections/BeltJourney";
import { Sensei } from "@/components/sections/Sensei";
import { Gallery } from "@/components/sections/Gallery";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <SmoothScroll>
      <a
        href="#philosophy"
        className="sr-only z-[80] bg-blood px-4 py-3 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <Philosophy />
        <Programs />
        <BeltJourney />
        <Sensei />
        <Gallery />
        <FinalCta />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
