"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/gsap";
import { getLenis, registerScrollTarget, scrollToHash } from "@/components/SmoothScroll";
import { brand, disciplines, images } from "@/content/elevate";

/**
 * ENTER THE ARENA — one pinned, scroll-scrubbed shot.
 *
 * Technique: hybrid 2.5D. The exterior photo has its doorway cut out with a CSS mask;
 * the two door leaves are real 3D planes (hinged at the outer jambs, with thickness)
 * textured with their own slice of the same photo, so the closed state is pixel-identical.
 * Behind the doorway sits the interior photo on its own layer. A camera push scales the
 * facade much faster than the interior (parallax by distance), so walking through the
 * door feels physical. From there the same timeline pushes into the ring and hands over
 * to the four disciplines, each with its own transition.
 *
 * Desktop (≥1024px): the full sequence is pinned.
 * Mobile: only the entrance is pinned (short); disciplines follow as normal sections.
 * Reduced motion: no pin, static entrance, everything readable.
 */

const SCENES = ["Arrive", "Enter", "Boxing", "Kickboxing", "Taekwondo", "Personal"];
const INTRO = ["EVERY JOURNEY STARTS", "WITH ONE STEP."];
const WELCOME = ["WELCOME TO", "ELEVATE."];
// The arena box is 16:9 and covers the viewport, so on tall screens it is wider than 100vw.
// Phones get a middle size (~1200w): sharper than a 100vw pick, without the full 1920w download.
const ARENA_SIZES = "(max-aspect-ratio: 16/9) and (max-width: 767px) 80vh, (max-aspect-ratio: 16/9) 177.78vh, 100vw";

export function Arena() {
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const [inArena, setInArena] = useState(true);
  // Discipline photos load once the visitor starts scrolling, not with the first paint.
  const [armed, setArmed] = useState(false);
  const stRef = useRef<ScrollTrigger | null>(null);
  const sceneRef = useRef(0);
  const armedRef = useRef(false);
  const stageAt = useRef<number[]>([]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const desktop = !!ctx.conditions?.desktop;
        const stage = q("[data-stage]")[0];
        const interior = q("[data-interior]")[0];
        const facade = q("[data-facade]")[0];
        const leafL = q("[data-leaf='l']")[0];
        const leafR = q("[data-leaf='r']")[0];
        const shadeL = q("[data-shade='l']")[0];
        const shadeR = q("[data-shade='r']")[0];

        // Two triggers over the same scroll range: this one pins, a second one (below) scrubs
        // the timeline. A single trigger that both pins and animates makes every refresh()
        // render the whole timeline to its end and back (to check whether the animation moves
        // the pinned element, which this one never does), and invalidateOnRefresh re-initialised
        // every tween on top: ~1s of startup work on a throttled phone, ~3s on desktop. Split,
        // the tweens initialise lazily as the playhead first reaches them, in the same order.
        // The pin is created first, before any tween writes styles, so it measures clean layout;
        // Skip Intro, deep links and the scroll length all depend only on it.
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * (desktop ? 9 : 3.2)}`,
          pin: true,
          anticipatePin: 1,
        });
        stRef.current = st;

        // ---- Opening on load: logo is in the nav; headline, light and cue arrive here.
        const intro = gsap.timeline({ delay: 0.2 });
        intro
          .fromTo(q("[data-ambient]"), { opacity: 0 }, { opacity: 1, duration: 2.2, ease: "power2.out" }, 0)
          .fromTo(q("[data-intro-zoom]"), { scale: 1.06 }, { scale: 1, duration: 2.6, ease: "power3.out" }, 0)
          .fromTo(
            q("[data-intro] > span > span"),
            { y: 0, yPercent: 110 },
            { yPercent: 0, duration: 1.2, stagger: 0.1, ease: "expo.out" },
            0.5,
          )
          .fromTo(q("[data-intro-meta]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.1)
          .fromTo(q("[data-cue]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.4);

        // ---- The scrubbed shot. Nothing it controls is visible at the top of the page (the
        // welcome and discipline layers are hidden by CSS, the room sits behind closed doors),
        // so it is built in the next task rather than inside React's hydration commit.
        let unregister = () => {};
        const build = window.setTimeout(() => ctx.add(() => {
                  gsap.set(interior, { scale: 0.62, yPercent: -4.5 });
          gsap.set(q("[data-welcome-sub]"), { autoAlpha: 0, y: 16 });
          gsap.set(q("[data-arena-welcome] > span > span"), { y: 0, yPercent: 110, visibility: "visible" });

          const tl = gsap.timeline({ defaults: { ease: "none" } });

          // Arrive → the headline steps aside as the visitor starts to scroll
          tl.to(q("[data-intro] > span > span"), { yPercent: -110, stagger: 0.05, duration: 0.6, ease: "power2.in" }, 0.15)
            .to(q("[data-intro-meta], [data-cue]"), { autoAlpha: 0, duration: 0.4 }, 0.15)

            // Doors. First they unlatch: a few degrees, and a blade of light appears in the seam.
            // Then the weight takes over and they swing inward on their hinges. They stop short
            // of flat (≈74°) so they stay in the shot as solid slabs, edges lit from inside.
            .to(leafL, { rotateY: 7, duration: 0.55, ease: "power2.out" }, 0.3)
            .to(leafR, { rotateY: -7, duration: 0.55, ease: "power2.out" }, 0.3)
            .fromTo(q("[data-crack]"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0.3)
            .to(leafL, { rotateY: 74, duration: 1.75, ease: "power2.inOut" }, 0.85)
            .to(leafR, { rotateY: -74, duration: 1.75, ease: "power2.inOut" }, 0.85)
            .to([shadeL, shadeR], { opacity: 0.72, duration: 1.9, ease: "power1.in" }, 0.5)
            .fromTo(q("[data-rim]"), { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power1.inOut" }, 0.6)
            .to(q("[data-crack]"), { opacity: 0, duration: 0.45, ease: "power1.in" }, 0.95)
            .fromTo(q("[data-spill]"), { opacity: 0 }, { opacity: 1, duration: 1.4, ease: "power1.inOut" }, 0.8)
            .fromTo(q("[data-floor-light]"), { opacity: 0, scaleX: 0.25 }, { opacity: 1, scaleX: 1, duration: 1.8, ease: "power2.out" }, 0.45)

            // Camera: one continuous move. A slow approach while the doors open,
            // gathering speed through the doorway. The facade is near, so it grows far faster
            // than the room behind it; the two layers never part, so there is no black gap.
            .to(stage, { scale: 1.42, yPercent: 3, duration: 2.6, ease: "power1.inOut" }, 0)
            .to(interior, { scale: 0.7, yPercent: -3.6, duration: 2.6, ease: "power1.inOut" }, 0)
            .to(stage, { scale: 6, yPercent: 10, duration: 1.5, ease: "power2.in" }, 2.6)
            .to(interior, { scale: 1.08, yPercent: 0, duration: 1.5, ease: "power1.in" }, 2.6)
            .to(q("[data-spill], [data-floor-light]"), { opacity: 0, duration: 0.6 }, 3.3)
            .to(facade, { autoAlpha: 0, duration: 0.25 }, 3.85)
            .to(q("[data-doorway]"), { autoAlpha: 0, duration: 0.25 }, 3.85)

            // Inside: welcome
            .to(q("[data-interior-shade]"), { opacity: 0.55, duration: 0.8 }, 3.8)
            .to(q("[data-arena-welcome] > span > span"), { yPercent: 0, stagger: 0.08, duration: 0.8, ease: "expo.out" }, 3.95)
            .to(q("[data-welcome-sub]"), { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 4.3)
            .to(interior, { scale: 1.2, duration: 1.5 }, 4.1);

          let end = 5.6;

          if (desktop) {
            tl.to(q("[data-arena-welcome] > span > span"), { yPercent: -110, stagger: 0.05, duration: 0.6, ease: "power2.in" }, 5.1)
              .to(q("[data-welcome-sub]"), { autoAlpha: 0, duration: 0.4 }, 5.1)
              .to(q("[data-interior-shade]"), { opacity: 0, duration: 0.5 }, 5.1);

            // Boxing: the camera walks toward the ring, the house lights drop,
            // and a spotlight opens from the rig onto the fighter.
            const boxing = q("[data-disc='boxing']")[0];
            tl.to(interior, { scale: 1.75, yPercent: -16, duration: 1.3, ease: "power2.in" }, 5.3)
              .to(q("[data-interior-shade]"), { opacity: 0.94, duration: 0.45, ease: "power2.in" }, 6.0)
              .set(boxing, { autoAlpha: 1 }, 6.39)
              .fromTo(boxing, { "--bs": "-16%" }, { "--bs": "105%", duration: 1.0, ease: "power2.inOut" }, 6.4)
              .fromTo(q("[data-flash]"), { opacity: 0 }, { opacity: 0.55, duration: 0.25, ease: "power2.in" }, 6.35)
              .to(q("[data-flash]"), { opacity: 0, duration: 0.8, ease: "power2.out" }, 6.6)
              .fromTo(q("[data-disc='boxing'] [data-img]"), { scale: 1.22 }, { scale: 1.04, duration: 1.4, ease: "power2.out" }, 6.4)
              .to(interior, { autoAlpha: 0, duration: 0.1 }, 7.4)
              .to(q("[data-disc='boxing'] [data-img]"), { scale: 1.03, xPercent: -1.5, duration: 1.2 }, 7.8);
            textIn("boxing", 6.95);

            // Kickboxing: a feathered sweep along the line of the kick (her leg rises to the
            // left), carrying a faint light streak; the boxer is pushed out the other way.
            textOut("boxing", 8.3);
            tl.set(q("[data-disc='kickboxing']"), { autoAlpha: 1 }, 8.39)
              .fromTo(q("[data-disc='kickboxing']"), { "--kw": "-15%" }, { "--kw": "115%", duration: 1.15, ease: "power2.inOut" }, 8.4)
              .fromTo(q("[data-disc='kickboxing'] [data-img]"), { xPercent: 5, scale: 1.1 }, { xPercent: 0, scale: 1.02, duration: 1.5, ease: "power2.out" }, 8.4)
              .to(q("[data-disc='boxing'] [data-img]"), { xPercent: -8, duration: 1.15, ease: "power2.inOut" }, 8.4)
              .to(q("[data-disc='kickboxing'] [data-img]"), { scale: 1, xPercent: -1.5, duration: 1.0 }, 9.9);
            textIn("kickboxing", 9.15);

            // Taekwondo: the old scene clears to black first, then the frame opens
            // from its centre line like a curtain. Nothing floats over the previous photo.
            textOut("kickboxing", 10.5);
            tl.set(q("[data-disc='taekwondo']"), { autoAlpha: 1 }, 10.74).fromTo(
              q("[data-disc='taekwondo']"),
              { clipPath: "inset(50% 0% 50% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "expo.inOut" },
              10.75,
            )
              .fromTo(q("[data-disc='taekwondo'] [data-frame]"), { clipPath: "inset(50% 0% 50% 0%)", scale: 0.96 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.0, ease: "expo.inOut" }, 11.15)
              .fromTo(q("[data-disc='taekwondo'] [data-img]"), { scale: 1.18 }, { scale: 1.03, duration: 2.2, ease: "power2.out" }, 11.15);
            textIn("taekwondo", 11.75);

            // Personal training: the taekwondo frame shutters upward and clears,
            // then the next frame rises in the same direction. One image at a time.
            textOut("taekwondo", 13.0);
            tl.to(q("[data-disc='taekwondo'] [data-frame]"), { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "power3.in" }, 13.1)
              .set(q("[data-disc='personal']"), { autoAlpha: 1 }, 13.72)
              .fromTo(q("[data-disc='personal'] [data-frame]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.out" }, 13.75)
              .fromTo(q("[data-disc='personal'] [data-img]"), { scale: 1.45 }, { scale: 1.03, duration: 1.6, ease: "power3.out" }, 13.75);
            textIn("personal", 14.3);
            tl.to({}, { duration: 1.0 }, 14.9);
            end = tl.duration();
          }

          function textIn(key: string, at: number) {
            const base = `[data-disc-text='${key}']`;
            tl.set(q(base), { visibility: "visible" }, at - 0.01)
              .fromTo(q(`${base} [data-l] > span`), { y: 0, yPercent: 110 }, { yPercent: 0, stagger: 0.07, duration: 0.8, ease: "expo.out" }, at)
              .fromTo(q(`${base} [data-f]`), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.6, ease: "power2.out" }, at + 0.2);
          }
          function textOut(key: string, at: number) {
            const base = `[data-disc-text='${key}']`;
            tl.to(q(`${base} [data-l] > span`), { yPercent: -110, stagger: 0.04, duration: 0.5, ease: "power2.in" }, at)
              .to(q(`${base} [data-f]`), { autoAlpha: 0, duration: 0.35 }, at);
          }

          // Scene boundaries for the progress rail and the Disciplines anchor
          stageAt.current = desktop ? [0, 3.9, 6.5, 8.6, 10.9, 13.8] : [0, 3.9];
          const total = tl.duration();

          ScrollTrigger.create({
            start: () => st.start,
            end: () => st.end,
            scrub: desktop ? 1 : 0.6,
            animation: tl,
            onUpdate: (self) => {
              // Only touch React state when something actually changes (this runs every frame).
              if (!armedRef.current && self.progress > 0.02) {
                armedRef.current = true;
                setArmed(true);
              }
              const t = self.progress * total;
              let s = 0;
              stageAt.current.forEach((at, i) => {
                if (t >= at - 0.2) s = i;
              });
              if (s !== sceneRef.current) {
                sceneRef.current = s;
                setScene(s);
              }
            },
          });

          // "Disciplines" in the nav lands on the boxing beat on desktop
          unregister = desktop
            ? registerScrollTarget("#disciplines", () => st.start + (st.end - st.start) * (7.2 / end))
            : () => {};
        }), 0);

        return () => {
          window.clearTimeout(build);
          unregister();
          stRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // Skip Intro stays available while the visitor is inside the pinned shot
  useEffect(() => {
    const onScroll = () => {
      const st = stRef.current;
      if (!st) return setInArena(window.scrollY < window.innerHeight * 0.8);
      setInArena(window.scrollY < st.end - window.innerHeight * 0.25);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const skip = () => scrollToHash("#schedule", getLenis());

  return (
    <section
      ref={root}
      id="top"
      aria-label="Enter the arena"
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-ink text-paper"
    >
      {/* ---------- Interior (far layer) ---------- */}
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="arena-box">
        <div data-interior className="absolute inset-0 will-change-transform">
          <Image src={images.interior} alt="" fill loading="eager" fetchPriority="high" sizes={ARENA_SIZES} className="object-cover" />
          {/* bright light from inside, seen through the opening */}
          <div
            data-spill
            className="absolute inset-0 opacity-0 mix-blend-screen"
            style={{ background: "radial-gradient(40% 50% at 50% 45%, rgba(255,250,240,.32), transparent 70%)" }}
          />
          <div data-interior-shade className="absolute inset-0 bg-ink opacity-0" />
        </div>
        </div>
      </div>

      {/* ---------- Exterior (near layer) ---------- */}
      <div aria-hidden data-intro-zoom className="absolute inset-0 overflow-hidden">
        <div className="arena-box">
        <div data-stage className="absolute inset-0 will-change-transform" style={{ transformOrigin: "50.03% 45.5%" }}>
          {/* light in the seam, behind the facade and the leaves */}
          <div data-crack className="arena-crack opacity-0" />
          <div data-facade className="arena-facade absolute inset-0">
            <Image src={images.exterior} alt="" fill preload fetchPriority="high" sizes={ARENA_SIZES} className="object-cover" />
            {/* light pooling on the wet ground as the doors open */}
            <div
              data-floor-light
              className="absolute left-[30%] top-[68%] h-[22%] w-[40%] origin-top opacity-0 mix-blend-screen"
              style={{ background: "radial-gradient(50% 60% at 50% 0%, rgba(255,248,236,.55), transparent 75%)" }}
            />
            {/* breathing ambience: the uplights and the haze */}
            <div
              data-ambient
              className="absolute inset-0 opacity-0 mix-blend-screen"
              style={{
                background:
                  "radial-gradient(18% 14% at 33.5% 70%, rgba(255,255,255,.14), transparent 70%), radial-gradient(18% 14% at 66.5% 70%, rgba(255,255,255,.14), transparent 70%), radial-gradient(30% 8% at 50% 19%, rgba(255,255,255,.12), transparent 70%)",
              }}
            />
          </div>

          {/* Doors: two hinged leaves with thickness */}
          <div data-doorway className="arena-doorway">
            {(["l", "r"] as const).map((side) => (
              <div key={side} data-leaf={side} className={`arena-leaf arena-leaf-${side}`}>
                <div className="arena-leaf-tex">
                  <Image src={images.exterior} alt="" width={1920} height={1080} sizes={ARENA_SIZES} />
                  {/* the face turns away from the light as it opens */}
                  <div
                    data-shade={side}
                    className="absolute inset-0 opacity-0"
                    style={{
                      background:
                        side === "l"
                          ? "linear-gradient(90deg, rgba(0,0,0,.55), rgba(0,0,0,.95))"
                          : "linear-gradient(270deg, rgba(0,0,0,.55), rgba(0,0,0,.95))",
                    }}
                  />
                  {/* the free edge catches the light coming through the gap */}
                  <div
                    data-rim
                    className={`absolute inset-y-0 w-[14%] opacity-0 ${side === "l" ? "right-0" : "left-0"}`}
                    style={{
                      background: `linear-gradient(${side === "l" ? "270deg" : "90deg"}, rgba(255,246,230,.34), transparent)`,
                    }}
                  />
                </div>
                <div className="arena-edge" />
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>

      {/* vignette + grain over the whole shot */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(11,11,13,.75))" }}
      />

      {/* ---------- Disciplines (desktop cinematic layers) ---------- */}
      <div className="arena-cine">
        <div aria-hidden data-flash className="pointer-events-none absolute inset-0 z-[5] opacity-0 mix-blend-screen" style={{ background: "radial-gradient(45% 60% at 52% 0%, rgba(255,255,255,.9), transparent 70%)" }} />
        {disciplines.map((d) => (
          <DisciplineLayer key={d.key} d={d} armed={armed} />
        ))}
      </div>

      {/* ---------- Copy ---------- */}
      <div className="pointer-events-none absolute inset-0 z-10 mx-auto max-w-[1840px] px-5 md:px-10">
        {/* Scene 01 */}
        <div className="absolute inset-x-5 bottom-24 md:inset-x-10 md:bottom-16">
          <p data-intro-meta className="mb-5 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/70">
            <span className="text-blood">{brand.name}</span>
            <span className="h-px w-10 bg-paper/30" />
            {brand.city}
          </p>
          <h1
            data-intro
            className="font-display text-[clamp(2.1rem,5.2vw,6.6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em]"
          >
            {INTRO.map((line) => (
              <span key={line} className="line-mask">
                <span>{line} </span>
              </span>
            ))}
          </h1>
        </div>

        <div data-cue className="motion-only absolute right-5 top-24 flex items-center gap-3 md:right-10 lg:bottom-16 lg:top-auto">

          <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-paper/80">Scroll to enter</span>
          <span className="relative block h-10 w-px overflow-hidden bg-paper/20">
            <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-blood" />
          </span>
        </div>

        {/* Scene 02 */}
        <div className="motion-only absolute inset-0 grid place-items-center text-center">
          <div>
            <h2
              data-arena-welcome
              className="font-display text-[clamp(1.9rem,8.6vw,8.5rem)] font-extrabold lg:text-[clamp(2.4rem,7.2vw,8.5rem)] uppercase leading-[0.88] tracking-[-0.04em]"
            >
              {WELCOME.map((line) => (
                <span key={line} className="line-mask">
                  <span>{line} </span>
                </span>
              ))}
            </h2>
            <p data-welcome-sub className="mt-6 text-[12px] font-medium uppercase tracking-[0.42em] text-paper/80 md:text-sm">
              Where discipline meets ambition.
            </p>
          </div>
        </div>
      </div>

      {/* ---------- Progress rail + Skip Intro ---------- */}
      <div className="arena-cine">
        <ol
          aria-hidden
          className={`absolute bottom-10 right-10 z-20 hidden flex-col items-end gap-2.5 transition-opacity duration-700 lg:flex ${
            scene > 0 ? "opacity-100" : "opacity-0"
          }`}
        >
          {SCENES.map((s, i) => (
            <li key={s} className="flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.3em]">
              <span className={`transition-colors duration-500 ${i === scene ? "text-paper" : "text-paper/45"}`}>
                0{i + 1} {s}
              </span>
              <span className={`block h-px transition-all duration-500 ${i === scene ? "w-8 bg-blood" : "w-4 bg-paper/30"}`} />
            </li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        onClick={skip}
        className={`btn btn-ghost on-dark fixed bottom-5 left-5 z-40 !px-4 !py-3 backdrop-blur-md transition-[opacity,visibility] duration-500 md:bottom-8 md:left-10 ${
          inArena ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        Skip intro <ArrowDown size={13} aria-hidden />
      </button>

      {/* Reduced motion: the entrance is a still frame; offer the way in */}
      <a
        href="#disciplines"
        className="rm-only btn btn-red absolute bottom-8 right-5 z-20 md:right-10"
      >
        Enter <ArrowRight size={14} aria-hidden />
      </a>
    </section>
  );
}

/** Split a headline into two lines so the longer line is as short as possible. */
function twoLines(text: string) {
  const w = text.split(" ");
  let best = [text];
  let bestLen = Infinity;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(" ");
    const b = w.slice(i).join(" ");
    const len = Math.max(a.length, b.length);
    if (len < bestLen) {
      bestLen = len;
      best = [a, b];
    }
  }
  return best;
}

function DisciplineLayer({ d, armed }: { d: (typeof disciplines)[number]; armed: boolean }) {
  const framed = d.key === "taekwondo" || d.key === "personal";
  const right = d.key === "personal"; // copy sits right of the photo
  const img = armed ? (
    <Image src={d.image} alt={d.imageAlt} fill sizes={framed ? "36vw" : "100vw"} className="object-cover" style={{ objectPosition: d.focus }} />
  ) : null;

  return (
    <div
      data-disc={d.key}
      className={`invisible absolute inset-0 overflow-hidden bg-ink opacity-0 ${
        d.key === "boxing" ? "arena-spot" : d.key === "kickboxing" ? "arena-kick" : ""
      }`}
    >
      {framed ? (
        <div
          data-frame
          className={`absolute top-[13vh] h-[68vh] w-[34vw] overflow-hidden bg-ink-2 ${right ? "left-[13vw]" : "right-[12vw]"}`}
        >
          <div data-img className="absolute inset-0 will-change-transform">
            {img}
          </div>
        </div>
      ) : (
        <div data-img className="absolute inset-0 will-change-transform">
          {img}
        </div>
      )}
      {!framed && (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              d.key === "boxing"
                ? "linear-gradient(90deg, rgba(11,11,13,.0) 40%, rgba(11,11,13,.85)), linear-gradient(0deg, rgba(11,11,13,.7), transparent 45%)"
                : "linear-gradient(90deg, rgba(11,11,13,.85), rgba(11,11,13,0) 55%), linear-gradient(0deg, rgba(11,11,13,.6), transparent 40%)",
          }}
        />
      )}
      {d.key === "kickboxing" && <div aria-hidden className="arena-kick-streak pointer-events-none absolute inset-0" />}
      {/* large ghost index, Japanese-editorial counterweight */}
      <span
        aria-hidden
        className={`absolute bottom-[-4vw] font-display text-[26vw] font-extrabold leading-none tracking-[-0.06em] text-paper/[0.04] ${
          right ? "right-[2vw]" : "left-[2vw]"
        }`}
      >
        {d.index}
      </span>

      <DisciplineCopy d={d} placement={d.key === "boxing" ? "right" : right ? "right-col" : "left"} />
    </div>
  );
}

function DisciplineCopy({
  d,
  placement,
}: {
  d: (typeof disciplines)[number];
  placement: "left" | "right" | "right-col";
}) {
  const pos =
    placement === "right"
      ? "right-[6vw] bottom-[25vh] items-end text-right"
      : placement === "right-col"
        ? "left-[54vw] top-1/2 -translate-y-1/2"
        : "left-[9vw] top-1/2 -translate-y-1/2";
  // the taekwondo copy stops short of its photo frame (which starts at 54vw)
  const width = placement === "right-col" ? "w-[40vw]" : d.key === "taekwondo" ? "w-[42vw]" : "w-[44vw]";
  const lines = twoLines(d.headline.replace(/\.$/, ""));
  // Each line stays on one line (nowrap), so size the type to the longest line:
  // a Syne ExtraBold cap is about 1.1em wide. Short headlines keep the full 4.3vw.
  const longest = Math.max(...lines.map((l, i) => l.length + (i === lines.length - 1 ? 1 : 0)));
  const fontSize = `clamp(2rem, min(4.3vw, ${(100 / (longest * 1.12)).toFixed(2)}cqi), 6.2rem)`;
  return (
    <div data-disc-text={d.key} className={`@container absolute z-10 flex max-w-[52rem] flex-col ${width} ${pos}`}>
      <p data-f className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.34em] text-paper/70">
        <span className="text-blood">{d.index}</span>
        <span className="h-px w-10 bg-paper/30" />
        {d.name}
      </p>
      <h3 className="whitespace-nowrap font-display font-extrabold uppercase leading-[0.9] tracking-[-0.04em]" style={{ fontSize }}>
        {lines.map((line, i, arr) => (
            <span key={line} data-l className="line-mask">
              <span>
                {line}
                {i === arr.length - 1 && <span className="text-blood">.</span>}
              </span>
            </span>
          ))}
      </h3>
      <p data-f className="mt-7 max-w-[34rem] text-[15px] leading-relaxed text-paper/75">
        {d.copy}
      </p>
      <ul data-f className={`mt-6 flex flex-wrap gap-2 ${placement === "right" ? "justify-end" : ""}`}>
        {d.includes.map((x) => (
          <li key={x} className="border border-paper/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-paper/80">
            {x}
          </li>
        ))}
      </ul>
      <a
        data-f
        href="#schedule"
        className={`pointer-events-auto u-link mt-8 inline-flex items-center gap-2 self-start text-[12px] font-semibold uppercase tracking-[0.24em] text-paper ${
          placement === "right" ? "self-end" : ""
        }`}
      >
        {d.key === "personal" ? "Arrange a session" : "See class times"} <ArrowRight size={13} aria-hidden />
      </a>
    </div>
  );
}
