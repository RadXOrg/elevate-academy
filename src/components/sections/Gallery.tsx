"use client";

import Image from "next/image";
import { useRef } from "react";
import { gallery } from "@/content/site";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

const WORDS = ["Rei", "Kihon", "Kata", "Kumite", "Zanshin", "Dōjō"];

/**
 * Editorial order: one dominant opening frame, then a tall/wide pair,
 * then a pull quote that closes the sequence.
 */
const LAYOUT = [
  { col: "md:col-span-12", aspect: "aspect-[4/3] md:aspect-[21/9]", sizes: "100vw", lead: true },
  { col: "md:col-span-4 md:col-start-1", aspect: "aspect-[3/4]", sizes: "(min-width: 768px) 34vw, 100vw" },
  { col: "md:col-span-7 md:col-start-6 md:mt-40", aspect: "aspect-[16/10]", sizes: "(min-width: 768px) 58vw, 100vw" },
] as const;

export function Gallery() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-gl-head] [data-line] > span", {
          yPercent: 110,
          duration: 1.2,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-gl-head]", start: "top 75%" },
        });

        gsap.utils.toArray<HTMLElement>("[data-shot]").forEach((shot, i) => {
          const frame = shot.querySelector("[data-shot-frame]");
          const img = shot.querySelector("[data-shot-img]");
          const from = shot.dataset.lead
            ? "inset(12% 12% 12% 12%)"
            : i % 2
              ? "inset(100% 0% 0% 0%)"
              : "inset(0% 100% 0% 0%)";

          if (shot.dataset.lead) {
            // The opening frame opens up with the scroll itself
            gsap.fromTo(
              frame,
              { clipPath: from },
              { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: shot, start: "top 95%", end: "top 25%", scrub: true } },
            );
            gsap.fromTo(
              img,
              { scale: 1.25 },
              { scale: 1, ease: "none", scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true } },
            );
          } else {
            gsap
              .timeline({ scrollTrigger: { trigger: shot, start: "top 82%" } })
              .fromTo(frame, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" })
              .fromTo(img?.firstElementChild ?? null, { scale: 1.2 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0.2);
            gsap.fromTo(
              img,
              { yPercent: -8 },
              { yPercent: 8, ease: "none", scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true } },
            );
          }
          gsap.from(shot.querySelector("figcaption"), {
            opacity: 0,
            y: 14,
            duration: 0.9,
            scrollTrigger: { trigger: shot, start: "top 70%" },
          });
        });

        gsap.from("[data-gl-quote] > *", {
          y: 40,
          opacity: 0,
          duration: 1.1,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-gl-quote]", start: "top 80%" },
        });

        gsap.fromTo(
          "[data-marquee-track]",
          { xPercent: 0 },
          { xPercent: -25, ease: "none", scrollTrigger: { trigger: "[data-marquee-track]", start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="dojo" aria-labelledby="dojo-title" className="relative overflow-hidden bg-ink py-28 text-paper md:py-44">
      <header data-gl-head className="mx-auto grid max-w-[1840px] gap-10 px-5 md:px-10 lg:grid-cols-12 xl:px-24">
        <div className="lg:col-span-9">
          <p className="t-eyebrow mb-10 flex items-center gap-3 text-paper/60">
            <span className="text-blood">06</span>
            <span className="h-px w-10 bg-paper/30" />
            Inside the Dojo
          </p>
          <h2 id="dojo-title" className="t-huge uppercase">
            <span data-line className="line-mask">
              <span>Where discipline</span>
            </span>
            <span data-line className="line-mask md:pl-[10vw]">
              <span>
                becomes character<span className="text-blood">.</span>
              </span>
            </span>
          </h2>
        </div>
        <p className="max-w-xs self-end text-base leading-relaxed text-paper/60 lg:col-span-3 lg:justify-self-end">
          A dojo is &ldquo;the place of the way.&rdquo; Ours is a calm, focused space where every age trains side by side.
        </p>
      </header>

      {/* Scroll-driven word band */}
      <div aria-hidden className="my-20 overflow-hidden border-y border-white/10 py-6 md:my-28">
        <div data-marquee-track className="flex w-max gap-12 whitespace-nowrap">
          {[...WORDS, ...WORDS, ...WORDS].map((w, i) => (
            <span
              key={i}
              className="flex items-center gap-12 font-display text-[12vw] font-extrabold uppercase leading-none tracking-[-0.04em] text-transparent md:text-[7vw]"
              style={{ WebkitTextStroke: "1px rgba(245,243,239,.35)" }}
            >
              {w}
              <span className="inline-block h-3 w-3 rounded-full bg-blood md:h-4 md:w-4" />
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-[1840px] grid-cols-1 gap-x-8 gap-y-16 px-5 md:grid-cols-12 md:gap-y-24 md:px-10 xl:px-24">
        {gallery.map((g, i) => {
          const l = LAYOUT[i] ?? LAYOUT[LAYOUT.length - 1];
          const lead = "lead" in l && l.lead;
          return (
            <figure key={g.src} data-shot data-lead={lead ? "" : undefined} className={l.col}>
              <div data-shot-frame className={`group relative w-full overflow-hidden bg-ink-2 ${l.aspect}`}>
                <div data-shot-img className="absolute -inset-y-[9%] inset-x-0">
                  <div className="absolute inset-0">
                    <Image
                      src={g.src}
                      alt={g.alt}
                      fill
                      sizes={l.sizes}
                      className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-dojo)] group-hover:scale-[1.035]"
                    />
                  </div>
                </div>
                {lead && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />}
              </div>
              <figcaption
                className={`mt-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.25em] text-paper/55 ${
                  lead ? "md:hidden" : ""
                }`}
              >
                <span className="text-blood">{String(i + 1).padStart(2, "0")}</span>
                {g.caption}
              </figcaption>
              {lead && (
                <figcaption className="relative -mt-14 hidden items-end justify-between px-8 text-[11px] uppercase tracking-[0.25em] text-paper/75 md:flex">
                  <span className="flex items-center gap-3">
                    <span className="text-blood">01</span>
                    {g.caption}
                  </span>
                  <span className="text-paper/60">Kairo Dojo</span>
                </figcaption>
              )}
            </figure>
          );
        })}

        {/* Pull quote: editorial counterweight to the last frame */}
        <blockquote
          data-gl-quote
          className="flex flex-col justify-center md:col-span-7 md:col-start-3 md:row-start-3 md:pt-8 lg:col-span-6 lg:col-start-4"
        >
          <span aria-hidden className="font-display text-6xl font-extrabold leading-none text-blood">
            &ldquo;
          </span>
          <p className="mt-2 font-display text-[clamp(1.6rem,2.8vw,3rem)] font-bold uppercase leading-[1] tracking-[-0.02em]">
            The mat is honest. It only gives back what you bring to it.
          </p>
          <footer className="t-eyebrow mt-8 flex items-center gap-3 text-paper/60">
            <span className="h-px w-10 bg-blood" />
            The dojo
          </footer>
        </blockquote>
      </div>
    </section>
  );
}
