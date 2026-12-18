"use client";

import { useRef } from "react";
import { belts } from "@/content/site";
import { Belt } from "../Belt";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

/**
 * One pinned, scrubbed sequence: the headline opens the scene, a single belt
 * ties itself on, then recolours rank by rank while the name and message
 * follow. It closes on the black belt before the page releases the pin.
 */
export function BeltJourney() {
  const root = useRef<HTMLElement>(null);
  const n = belts.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const names = q("[data-bj-name]");
        const msgs = q("[data-bj-msg]");
        const segs = q("[data-bj-seg]");
        const belt = q("[data-bj-belt]")[0] as HTMLElement;
        const counter = q("[data-bj-counter]")[0];
        const knot = q("[data-bj-belt] [data-belt-knot]");
        const tails = q("[data-bj-belt] [data-belt-tail]");

        gsap.set(names, { y: 0, yPercent: 110 });
        gsap.set(msgs, { autoAlpha: 0, y: 24 });
        gsap.set(segs, { scaleX: 0 });
        gsap.set(belt, { clipPath: "inset(0% 50% 0% 50%)" });

        // Belt colour is a pure function of the timeline's time, written to the CSS variable
        // (and the glow) on every update. Tweening "--belt" directly made GSAP record stale or
        // empty start values, which left the first (white) stage transparent or the wrong colour.
        const glow = q("[data-bj-glow]")[0] as HTMLElement;
        const colorEase = gsap.parseEase("power2.inOut");
        const stageStart = (i: number) => 2.6 + (i - 1) * 1.6 + 0.4;
        const paintAt = (t: number) => {
          let color = belts[0].color;
          for (let i = 1; i < n; i++) {
            const p = (t - stageStart(i)) / 1.1;
            if (p <= 0) break;
            color = p >= 1 ? belts[i].color : gsap.utils.interpolate(belts[i - 1].color, belts[i].color, colorEase(p));
          }
          belt.style.setProperty("--belt", color);
          glow.style.backgroundColor = color;
        };
        paintAt(0);
        gsap.set(tails, { scaleY: 0, transformOrigin: "50% 0%" });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 1 },
          onUpdate: () => paintAt(tl.time()),
        });

        // Opening: the headline holds, then gives way to the belt
        tl.to(q("[data-bj-intro] > span > span"), { yPercent: -110, stagger: 0.06, duration: 0.9, ease: "power3.in" }, 0.5)
          .to(q("[data-bj-intro-sub]"), { autoAlpha: 0, duration: 0.5 }, 0.5)
          .to(belt, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" }, 0.8)
          .to(tails, { scaleY: 1, stagger: 0.08, duration: 0.8, ease: "back.out(1.4)" }, 1.6)
          .to(names[0], { yPercent: 0, duration: 0.9, ease: "power3.out" }, 1.4)
          .to(msgs[0], { autoAlpha: 1, y: 0, duration: 0.7 }, 1.8)
          .to(segs[0], { scaleX: 1, duration: 1.2, ease: "none" }, 1.2)
          .addLabel("b0", 2.6);

        // Each promotion is one continuous change
        belts.forEach((b, i) => {
          if (i === 0) return;
          const at = 2.6 + (i - 1) * 1.6 + 0.3;
          tl.to(names[i - 1], { yPercent: -110, duration: 0.8, ease: "power3.in" }, at)
            .to(names[i], { yPercent: 0, duration: 0.8, ease: "power3.out" }, at + 0.55)
            .to(msgs[i - 1], { autoAlpha: 0, y: -24, duration: 0.5 }, at)
            .to(msgs[i], { autoAlpha: 1, y: 0, duration: 0.6 }, at + 0.75)
            .to(knot, { scale: 1.07, svgOrigin: "800 143", yoyo: true, repeat: 1, duration: 0.4 }, at + 0.35)
            .to(segs[i], { scaleX: 1, duration: 1.1, ease: "none" }, at)
            .addLabel(`b${i}`, at + 1.3);
        });

        // Closing beat on the black belt
        tl.to(q("[data-bj-sun]"), { scale: 1, autoAlpha: 1, duration: 0.6, ease: "back.out(2)" }, `b${n - 1}-=0.3`)
          .to(q("[data-bj-outro]"), { autoAlpha: 1, y: 0, duration: 0.6 }, `b${n - 1}-=0.2`)
          .to({}, { duration: 0.8 });

        const total = tl.duration();
        const stageAt = belts.map((_, i) => tl.labels[`b${i}`]);

        gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * (n + 1.2)}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: [0, ...stageAt.map((t) => t / total), 1],
              duration: { min: 0.25, max: 0.7 },
              delay: 0.08,
              ease: "power1.inOut",
              directional: false,
              inertia: false,
            },
            onUpdate: () => {
              const t = tl.time();
              let active = 0;
              stageAt.forEach((s, i) => {
                if (t >= s - 1) active = i;
              });
              counter.textContent = String(active + 1).padStart(2, "0");
            },
          },
        }).add(tl);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="journey"
      aria-labelledby="journey-title"
      className="relative overflow-hidden bg-ink text-paper motion-safe:h-[100svh] motion-safe:min-h-[560px]"
    >
      {/* ===== Animated stage (only when motion is allowed) ===== */}
      <div className="absolute inset-0 motion-reduce:hidden" aria-hidden>
        <div
          data-bj-glow
          className="absolute left-1/2 top-[55%] h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.1] blur-[140px]"
          style={{ backgroundColor: belts[0].color }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#0B0B0D_82%)]" />
        <div className="grain absolute inset-0 overflow-hidden" />

        <div className="relative mx-auto flex h-full max-w-[1840px] flex-col px-5 pb-8 pt-24 md:px-10 md:pb-10 md:pt-28 xl:px-24">
          <p className="t-eyebrow flex items-center gap-3 text-paper/60">
            <span className="text-blood">04</span>
            <span className="h-px w-10 bg-paper/30" />
            The Belt Journey
          </p>

          <div className="relative flex flex-1 flex-col items-center justify-center">
            {/* Opening headline */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
              <p data-bj-intro className="t-huge uppercase">
                <span className="line-mask">
                  <span>Progress is</span>
                </span>
                <span className="line-mask">
                  <span>
                    earned<span className="text-blood">.</span>
                  </span>
                </span>
              </p>
              <p data-bj-intro-sub className="t-eyebrow mt-8 text-paper/60">
                Every rank, one belt
              </p>
            </div>

            {/* Belt name: a one-line mask, one name visible at a time */}
            <div className="t-mega relative h-[0.9em] w-full overflow-hidden text-center uppercase !leading-[0.9]">
              {belts.map((b) => (
                <span key={b.name} data-bj-name className="absolute inset-x-0 top-0 block">
                  {b.name}
                </span>
              ))}
            </div>

            {/* The belt */}
            <div data-bj-belt className="relative w-[240vw] max-w-none sm:w-[160vw] lg:w-[118vw]">
              <Belt className="block h-auto w-full" />
            </div>

            {/* Message */}
            <div className="relative -mt-2 h-16 w-full max-w-xl text-center md:h-20">
              {belts.map((b) => (
                <p
                  key={b.name}
                  data-bj-msg
                  className="absolute inset-x-0 top-0 text-base font-light leading-snug text-paper/80 md:text-2xl"
                >
                  {b.message}
                </p>
              ))}
            </div>
            <p data-bj-outro className="t-eyebrow invisible translate-y-4 text-blood opacity-0">
              The way continues
            </p>
          </div>

          {/* Minimal progress */}
          <div className="mx-auto flex w-full max-w-xl items-center gap-4">
            <div className="flex flex-1 gap-1.5">
              {belts.map((b) => (
                <span key={b.name} className="relative h-[2px] flex-1 overflow-hidden bg-white/12">
                  <span data-bj-seg className="absolute inset-0 origin-left bg-paper" />
                </span>
              ))}
            </div>
            <span className="font-display text-xs font-semibold tracking-[0.2em] text-paper/60">
              <span data-bj-counter className="text-paper">
                01
              </span>{" "}
              / {String(n).padStart(2, "0")}
            </span>
            <span data-bj-sun className="invisible h-2 w-2 scale-0 rounded-full bg-blood opacity-0" />
          </div>
        </div>
      </div>

      {/* ===== Static version: shown for reduced motion; screen-reader content for everyone ===== */}
      <div className="relative mx-auto max-w-[1840px] px-5 py-28 motion-safe:sr-only md:px-10 md:py-40 xl:px-24">
        <p className="t-eyebrow mb-8 flex items-center gap-3 text-paper/60">
          <span className="text-blood">04</span>
          <span className="h-px w-10 bg-paper/30" />
          The Belt Journey
        </p>
        <h2 id="journey-title" className="t-huge uppercase">
          Progress is earned<span className="text-blood">.</span>
        </h2>
        <ol className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
          {belts.map((b, i) => (
            <li key={b.name} className="overflow-hidden border-t border-white/12 pt-6">
              <Belt color={b.color} className="-ml-[25%] block h-auto w-[150%] max-w-none" />
              <p className="mt-2 flex items-baseline gap-4">
                <span className="font-display text-xs font-semibold tracking-[0.2em] text-paper/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-2xl font-extrabold uppercase">{b.name} belt</span>
              </p>
              <p className="mt-2 text-paper/65">{b.message}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
