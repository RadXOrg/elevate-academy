import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Arena } from "@/components/arena/Arena";
import { DisciplinesList } from "@/components/arena/DisciplinesList";
import { Schedule } from "@/components/elevate/Schedule";
import { Levels } from "@/components/elevate/Levels";
import { Coaches } from "@/components/elevate/Coaches";
import { Journal } from "@/components/elevate/Journal";
import { FinalCall } from "@/components/elevate/FinalCall";
import { SiteFooter } from "@/components/elevate/SiteFooter";

/*
 * ELEVATE ACADEMY — Enter the Arena.
 * The KAIRO DOJO sections remain in src/components/sections (branch kairo-dojo-v3, tag v3.1).
 */
export default function Home() {
  return (
    <SmoothScroll>
      <a
        href="#schedule"
        className="sr-only z-[80] bg-blood px-4 py-3 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to schedule
      </a>
      <Nav />
      <main>
        <Arena />
        <DisciplinesList />
        <Schedule />
        <Levels />
        <Coaches />
        <Journal />
        <FinalCall />
      </main>
      <SiteFooter />
    </SmoothScroll>
  );
}
