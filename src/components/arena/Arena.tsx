"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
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
 * door feels physical. From there the same timeline pushes into the ring and keeps the
 * camera moving through one gym (V1.3): a lateral truck to kickboxing, on to taekwondo,
 * a push through a doorway into personal training, and a pull back to the whole room.
 *
 * Every layout with motion pins the full sequence on the same beats (STAGE_AT).
 * Desktop (≥1024px) travels a full frame between stations; phones and tablets travel
 * less and cross-fade, with a shorter pin.
 * Reduced motion: no pin, static entrance, the disciplines as a normal list (DisciplinesList).
 */

const SCENES = ["Arrive", "Enter", "Boxing", "Kickboxing", "Taekwondo", "Personal", "Academy"];
/** Where each scene starts on the shared timeline (progress rail; keep in step with the beats). */
const STAGE_AT = [0, 3.9, 6.5, 8.95, 11.15, 13.5, 15.7];
const INTRO = ["EVERY JOURNEY STARTS", "WITH ONE STEP."];
const WELCOME = ["WELCOME TO", "ELEVATE."];
const FINAL = ["FOUR PATHS.", "ONE ACADEMY."];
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
          end: () => `+=${window.innerHeight * (desktop ? 10 : 8)}`,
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
            q("[data-intro] [data-intro-out] > span"),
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
          gsap.set(q("[data-arena-welcome] > span > span, [data-final] > span > span"), { y: 0, yPercent: 110, visibility: "visible" });

          // immediateRender: false — no fromTo writes (and then reads back) its start state while
          // the timeline is built. Built eagerly, the V1.3 sequence cost ~1.2s of forced style and
          // layout in one task on a throttled phone. Every tween initialises when the playhead
          // first reaches it, like the .to() tweens; each layer and line is switched on at the
          // same instant as its first tween (never just before it), so no frame can show an
          // element in its CSS state.
          const tl = gsap.timeline({ defaults: { ease: "none", immediateRender: false } });

          // Arrive → the headline steps aside as the visitor starts to scroll
          // (The scroll exit moves wrapper elements, never the ones the load intro animates: a
          // visitor who scrolls before the intro has finished would otherwise have the intro
          // write its end state over the scrubbed one, leaving the headline over every scene.)
          tl.to(q("[data-intro-out]"), { yPercent: -110, stagger: 0.05, duration: 0.6, ease: "power2.in" }, 0.15)
            .to(q("[data-intro-meta-out], [data-cue-out]"), { autoAlpha: 0, duration: 0.4 }, 0.15)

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

          // ---- V1.3: inside → four disciplines → the academy. One timeline and one set of beats
          // (see STAGE_AT) for every layout; only the camera's travel differs. Desktop trucks a
          // full frame sideways between stations; phones and tablets move a quarter of that and
          // cross-fade, so the subject never leaves the narrow frame.
          const A = desktop
            ? { ringScale: 1.75, ringY: -16, truck: 100, inner: 8, dip: 0.94, wide: 1.12, fade: false }
            : { ringScale: 1.5, ringY: -8, truck: 26, inner: 4, dip: 0.97, wide: 1.06, fade: true };
          const layer = (k: string) => q(`[data-disc='${k}']`)[0];
          const plate = (k: string) => q(`[data-disc='${k}'] [data-plate]`)[0];
          const img = (k: string) => q(`[data-disc='${k}'] [data-img]`)[0];
          const shade = q("[data-interior-shade]")[0];
          const cam = q("[data-cam]")[0];

          tl.to(q("[data-arena-welcome] > span > span"), { yPercent: -110, stagger: 0.05, duration: 0.6, ease: "power2.in" }, 5.1)
            .to(q("[data-welcome-sub]"), { autoAlpha: 0, duration: 0.4 }, 5.1)
            .to(shade, { opacity: 0, duration: 0.5 }, 5.1);

          // 01 Boxing: the camera walks toward the ring, the house lights drop, and (desktop)
          // a spotlight opens from the rig onto the fighter. Unchanged from V1.2 on desktop.
          tl.to(interior, { scale: A.ringScale, yPercent: A.ringY, duration: 1.3, ease: "power2.in" }, 5.3)
            .to(shade, { opacity: 0.94, duration: 0.45, ease: "power2.in" }, 6.0)
            .set(layer("boxing"), { autoAlpha: 1, contentVisibility: "visible" }, 6.4)
            .fromTo(img("boxing"), { scale: 1.22 }, { scale: 1.03, duration: 1.9, ease: "power2.out" }, 6.4)
            .to(interior, { autoAlpha: 0, duration: 0.1 }, 7.4);
          if (desktop) {
            tl.fromTo(layer("boxing"), { "--bs": "-16%" }, { "--bs": "105%", duration: 1.0, ease: "power2.inOut" }, 6.4)
              .fromTo(q("[data-flash]"), { opacity: 0 }, { opacity: 0.55, duration: 0.25, ease: "power2.in" }, 6.35)
              .to(q("[data-flash]"), { opacity: 0, duration: 0.8, ease: "power2.out" }, 6.6);
          } else {
            tl.fromTo(plate("boxing"), { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power1.inOut" }, 6.35);
          }
          textIn("boxing", 6.95);

          // 02 Kickboxing: the camera trucks left along the gym wall to the bag area.
          textOut("boxing", 8.2);
          truck("boxing", "kickboxing", 8.35, "1");
          tl.fromTo(img("kickboxing"), { scale: 1.1 }, { scale: 1.02, duration: 2.1, ease: "power2.out" }, 8.35);
          textIn("kickboxing", 9.15);

          // 03 Taekwondo: the camera keeps travelling the same way, to the mats.
          textOut("kickboxing", 10.4);
          truck("kickboxing", "taekwondo", 10.55, "2");
          tl.fromTo(img("taekwondo"), { scale: 1.15 }, { scale: 1.03, duration: 2.3, ease: "power2.out" }, 10.55);
          textIn("taekwondo", 11.35);

          // 04 Personal training: the camera stops travelling and pushes forward, past the mats
          // and through a doorway into a smaller room. It echoes the entrance.
          textOut("taekwondo", 12.75);
          tl.to(plate("taekwondo"), { scale: 1.35, autoAlpha: 0, duration: 0.75, ease: "power2.in" }, 12.9)
            .set(layer("personal"), { autoAlpha: 1, contentVisibility: "visible" }, 13.3)
            .fromTo(
              plate("personal"),
              { clipPath: "inset(16% 40% 16% 40%)", scale: 0.92 },
              { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.95, ease: "power3.inOut" },
              13.3,
            )
            .fromTo(img("personal"), { scale: 1.3 }, { scale: 1.04, duration: 1.9, ease: "power2.out" }, 13.3)
            .set(layer("taekwondo"), { autoAlpha: 0 }, 13.66);
          textIn("personal", 13.95);

          // Final: the camera pulls back out to the whole room. Four paths, one academy.
          textOut("personal", 15.1);
          tl.to(plate("personal"), { scale: 0.8, autoAlpha: 0, duration: 0.8, ease: "power2.in" }, 15.25)
            // then the whole layer (its ghost "04" outlived the photo into the final frame)
            .to(layer("personal"), { autoAlpha: 0, duration: 0.3 }, 15.9)
            .to(interior, { autoAlpha: 1, duration: 0.5 }, 15.45)
            .to(interior, { scale: A.wide, yPercent: 0, duration: 1.6, ease: "power2.out" }, 15.45)
            .to(shade, { opacity: 0.62, duration: 0.8 }, 15.45)
            .to(q("[data-final] > span > span"), { yPercent: 0, stagger: 0.08, duration: 0.8, ease: "expo.out" }, 16.05)
            .fromTo(q("[data-final-sub]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 16.4)
            .to({}, { duration: 1.0 }, 16.9);

          /**
           * A lateral camera move between two stations. The camera moves left, so the scene
           * slides right. Depth comes from parallax: the photo inside each plate lags (far),
           * a concrete column sweeps across faster than the plates (near) and hides the seam,
           * and the camera eases back a touch mid-move. Nothing here depends on the viewport size.
           */
          function truck(from: string, to: string, at: number, pillar: string) {
            const d = 1.3;
            const fade = A.fade ? { autoAlpha: 0 } : {};
            tl.set(layer(to), { autoAlpha: 1, contentVisibility: "visible" }, at)
              .fromTo(plate(to), { xPercent: -A.truck, ...fade }, { xPercent: 0, autoAlpha: 1, duration: d, ease: "power2.inOut" }, at)
              .to(plate(from), { xPercent: A.truck, ...fade, duration: d, ease: "power2.inOut" }, at)
              .fromTo(img(to), { xPercent: A.inner }, { xPercent: 0, duration: d, ease: "power2.out" }, at)
              .to(img(from), { xPercent: -A.inner, duration: d, ease: "power2.inOut" }, at)
              .fromTo(
                q(`[data-pillar='${pillar}']`),
                { xPercent: -75, autoAlpha: 1 },
                { xPercent: 75, autoAlpha: 1, duration: d * 0.9, ease: "power1.inOut" },
                at + d * 0.05,
              )
              .to(cam, { scale: A.dip, duration: d / 2, ease: "sine.out" }, at)
              .to(cam, { scale: 1, duration: d / 2, ease: "sine.in" }, at + d / 2)
              .set(layer(from), { autoAlpha: 0 }, at + d);
          }

          function textIn(key: string, at: number) {
            const base = `[data-disc-text='${key}']`;
            tl.set(q(base), { visibility: "visible" }, at)
              .fromTo(q(`${base} [data-l] > span`), { y: 0, yPercent: 110 }, { yPercent: 0, stagger: 0.07, duration: 0.8, ease: "expo.out" }, at)
              .fromTo(q(`${base} [data-f]`), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.6, ease: "power2.out" }, at + 0.2);
          }
          function textOut(key: string, at: number) {
            const base = `[data-disc-text='${key}']`;
            tl.to(q(`${base} [data-l] > span`), { yPercent: -110, stagger: 0.04, duration: 0.5, ease: "power2.in" }, at)
              .to(q(`${base} [data-f]`), { autoAlpha: 0, duration: 0.35 }, at);
          }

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
              STAGE_AT.forEach((at, i) => {
                if (t >= at - 0.2) s = i;
              });
              if (s !== sceneRef.current) {
                sceneRef.current = s;
                setScene(s);
              }
            },
          });

          // "Disciplines" in the nav lands on the boxing beat (every layout now has it in the pin)
          unregister = registerScrollTarget("#disciplines", () => st.start + (st.end - st.start) * (7.2 / total));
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

      {/* ---------- Disciplines: stations of one gym, seen by one camera ---------- */}
      <div className="arena-cine">
        <div data-cam className="absolute inset-0 will-change-transform">
          {disciplines.map((d) => (
            <DisciplineLayer key={d.key} d={d} armed={armed} />
          ))}
        </div>
        {/* foreground columns that pass the lens during the lateral moves */}
        {(["1", "2"] as const).map((n) => (
          <div key={n} aria-hidden data-pillar={n} className="arena-pillar-track">
            <div className="arena-pillar" />
          </div>
        ))}
        <div aria-hidden data-flash className="pointer-events-none absolute inset-0 z-[5] opacity-0 mix-blend-screen" style={{ background: "radial-gradient(45% 60% at 52% 0%, rgba(255,255,255,.9), transparent 70%)" }} />
      </div>

      {/* ---------- Copy ---------- */}
      <div className="pointer-events-none absolute inset-0 z-10 mx-auto max-w-[1840px] px-5 md:px-10">
        {/* Scene 01 */}
        <div className="absolute inset-x-5 bottom-24 md:inset-x-10 md:bottom-16">
          <div data-intro-meta-out>
            <p data-intro-meta className="mb-5 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/70">
              <span className="text-blood">{brand.name}</span>
              <span className="h-px w-10 bg-paper/30" />
              {brand.city}
            </p>
          </div>
          <h1
            data-intro
            className="font-display text-[clamp(2.1rem,5.2vw,6.6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em]"
          >
            {INTRO.map((line) => (
              <span key={line} className="line-mask">
                <span data-intro-out>
                  <span className="block">{line} </span>
                </span>
              </span>
            ))}
          </h1>
        </div>

        <div data-cue-out className="motion-only absolute right-5 top-24 md:right-10 lg:bottom-16 lg:top-auto">
          <div data-cue className="flex items-center gap-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-paper/80">Scroll to enter</span>
            <span className="relative block h-10 w-px overflow-hidden bg-paper/20">
              <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-blood" />
            </span>
          </div>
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

        {/* Final reveal */}
        <div className="motion-only absolute inset-0 grid place-items-center px-5 text-center">
          <div>
            <h2
              data-final
              className="font-display text-[clamp(1.9rem,9vw,8rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] lg:text-[clamp(2.4rem,6.6vw,8rem)]"
            >
              {FINAL.map((line) => (
                <span key={line} className="line-mask">
                  <span>
                    {line.replace(/\.$/, "")}
                    <span className="text-blood">.</span>{" "}
                  </span>
                </span>
              ))}
            </h2>
            <ul
              data-final-sub
              className="mx-auto mt-7 flex max-w-[22rem] flex-wrap justify-center gap-x-5 gap-y-2 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/75 md:max-w-none md:text-xs"
            >
              {disciplines.map((d) => (
                <li key={d.key} className="flex items-center gap-2">
                  <span className="text-blood">{d.index}</span>
                  {d.name}
                </li>
              ))}
            </ul>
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

/**
 * One station of the gym. The layer is the visibility switch, the plate is what the camera
 * moves (the lateral trucks and the doorway), the frame places the photo, and the inner
 * [data-img] carries the slow push and the parallax lag.
 *
 * Desktop: boxing and kickboxing fill the frame; the two portrait photos stand full height
 * in the dark, feathered into it like a pool of light, never as a card.
 * Phones and tablets: every photo fills the top of the screen and fades into the copy below.
 */
function DisciplineLayer({ d, armed }: { d: (typeof disciplines)[number]; armed: boolean }) {
  const portrait = d.key === "taekwondo" || d.key === "personal";
  const right = d.key === "personal"; // copy sits right of the photo on desktop
  const frame = portrait
    ? `lg:inset-x-auto lg:h-full lg:aspect-[1200/1593] ${right ? "lg:left-[5vw]" : "lg:right-[5vw]"}`
    : "lg:h-full";

  return (
    <div data-disc={d.key} className={`invisible absolute inset-0 opacity-0 ${d.key === "boxing" ? "arena-spot" : ""}`}>
      <div data-plate className="absolute inset-0 overflow-hidden bg-ink will-change-transform">
        <div data-frame className={`absolute inset-x-0 top-0 h-[66svh] overflow-hidden max-lg:landscape:h-full ${frame}`}>
          <div data-img className="absolute inset-0 will-change-transform">
            {armed && (
              <Image
                src={d.image}
                alt={d.imageAlt}
                fill
                sizes={portrait ? "(min-width: 1024px) 76vh, 100vw" : "(max-width: 767px) 80vh, (max-width: 1023px) 120vh, 100vw"}
                className={`object-cover ${d.key === "personal" ? "brightness-[.72] contrast-[1.12]" : ""}`}
                style={{ objectPosition: d.focus }}
              />
            )}
          </div>
          {/* portrait photos melt into the dark room on desktop */}
          {portrait && (
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #0b0b0d, transparent 24%, transparent 76%, #0b0b0d), linear-gradient(0deg, #0b0b0d, transparent 22%), linear-gradient(180deg, rgba(11,11,13,.7), transparent 18%)",
              }}
            />
          )}
          {/* phones and tablets: the photo fades into the copy below */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-b from-transparent to-ink lg:hidden" />
        </div>
        {!portrait && (
          <div
            aria-hidden
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                d.key === "boxing"
                  ? "linear-gradient(90deg, rgba(11,11,13,.0) 40%, rgba(11,11,13,.85)), linear-gradient(0deg, rgba(11,11,13,.7), transparent 45%)"
                  : "linear-gradient(90deg, rgba(11,11,13,.85), rgba(11,11,13,0) 55%), linear-gradient(0deg, rgba(11,11,13,.6), transparent 40%)",
            }}
          />
        )}
        {/* the plate's own edges fall off to black, so stations never butt against each other */}
        <div aria-hidden className="arena-feather absolute inset-0" />
      </div>
      {/* large ghost index, editorial counterweight */}
      <span
        aria-hidden
        className={`absolute bottom-[-4vw] hidden font-display text-[26vw] font-extrabold leading-none tracking-[-0.06em] text-paper/[0.04] lg:block ${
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
  // Phones and tablets: bottom of the screen, above Skip Intro. Desktop: as in V1.2.
  const pos =
    placement === "right"
      ? "lg:right-[6vw] lg:bottom-[27vh] lg:items-end lg:text-right"
      : placement === "right-col"
        ? "lg:bottom-auto lg:left-[54vw] lg:top-1/2 lg:-translate-y-1/2"
        : "lg:bottom-auto lg:left-[8vw] lg:top-1/2 lg:-translate-y-1/2";
  const width = placement === "left" && d.key === "taekwondo" ? "lg:w-[38vw]" : placement === "right-col" ? "lg:w-[38vw]" : "lg:w-[42vw]";
  // V1.3 hierarchy: the discipline is the headline, the promise is the supporting line.
  const lines = twoLines(d.name.toUpperCase());
  // Each line stays on one line (nowrap), so size the type to the longest line:
  // a Syne ExtraBold cap averages about 1.2em (measured on TAEKWONDO and KICKBOXING; 1.12 clipped).
  const longest = Math.max(...lines.map((l) => l.length));
  const fit = `${(100 / (longest * 1.27)).toFixed(2)}cqi`;
  return (
    <div
      data-disc-text={d.key}
      className={`@container absolute inset-x-5 bottom-24 z-10 flex flex-col md:inset-x-10 md:bottom-28 lg:inset-x-auto lg:max-w-[52rem] ${width} ${pos}`}
    >
      <p data-f className="mb-4 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.34em] text-paper/70 lg:mb-6">
        <span className="text-blood">{d.index}</span>
        <span className="h-px w-10 bg-paper/30" />
        <span>/ 04</span>
      </p>
      <h3
        className="whitespace-nowrap font-display font-extrabold uppercase leading-[0.9] tracking-[-0.04em] [font-size:clamp(1.6rem,min(15vw,var(--fit)),4.6rem)] lg:[font-size:clamp(2rem,min(5vw,var(--fit)),6.6rem)]"
        style={{ "--fit": fit } as CSSProperties}
      >
        {lines.map((line) => (
          <span key={line} data-l className="line-mask">
            <span>{line}</span>
          </span>
        ))}
      </h3>
      <p data-l className="line-mask mt-3 font-display text-[clamp(1rem,4.6vw,1.5rem)] font-bold uppercase tracking-[-0.01em] text-paper/90 lg:mt-4 lg:text-[clamp(1.1rem,1.7vw,2rem)]">
        <span>
          {d.headline.replace(/\.$/, "")}
          <span className="text-blood">.</span>
        </span>
      </p>
      <p data-f className="mt-5 max-w-[34rem] text-[14px] leading-relaxed text-paper/75 max-lg:[@media(max-height:680px)]:hidden lg:mt-7 lg:text-[15px]">
        {d.copy}
      </p>
      <ul data-f className={`mt-6 hidden flex-wrap gap-2 lg:flex ${placement === "right" ? "justify-end" : ""}`}>
        {d.includes.map((x) => (
          <li key={x} className="border border-paper/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-paper/80">
            {x}
          </li>
        ))}
      </ul>
      <a
        data-f
        href="#schedule"
        className={`pointer-events-auto u-link mt-5 inline-flex items-center gap-2 self-start py-2 text-[12px] font-semibold uppercase tracking-[0.24em] text-paper lg:mt-8 ${
          placement === "right" ? "lg:self-end" : ""
        }`}
      >
        {d.key === "personal" ? "Arrange a session" : "See class times"} <ArrowRight size={13} aria-hidden />
      </a>
    </div>
  );
}
