"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { programs, formatAges, type Program } from "@/content/site";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

export function Programs() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-pg-head] [data-line] > span", {
          yPercent: 110,
          duration: 1.2,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-pg-head]", start: "top 75%" },
        });

        const panels = gsap.utils.toArray<HTMLElement>("[data-panel]");
        panels.forEach((panel, i) => {
          const img = panel.querySelector("[data-panel-img]");
          gsap.fromTo(
            img,
            { yPercent: -8 },
            { yPercent: 8, ease: "none", scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true } },
          );

          gsap.from(panel.querySelectorAll("[data-reveal]"), {
            y: 60,
            opacity: 0,
            duration: 1.1,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: panel, start: "top 55%" },
          });

          const next = panels[i + 1];
          if (!next) return;
          // As the next panel slides over, this one recedes into the dark.
          gsap.to(panel.querySelector("[data-panel-inner]"), {
            scale: 0.9,
            borderRadius: 0,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
          });
          gsap.to(panel.querySelector("[data-panel-dim]"), {
            opacity: 0.75,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="programs" aria-labelledby="programs-title" className="relative bg-ink text-paper">
      <header data-pg-head className="mx-auto max-w-[1840px] px-5 pb-20 pt-28 md:px-10 md:pb-28 md:pt-44 xl:px-24">
        <p className="t-eyebrow mb-10 flex items-center gap-3 text-paper/60">
          <span className="text-blood">03</span>
          <span className="h-px w-10 bg-paper/30" />
          Programs
        </p>
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <h2 id="programs-title" className="t-huge uppercase">
            <span data-line className="line-mask">
              <span>Choose</span>
            </span>
            <span data-line className="line-mask lg:pl-[10vw]">
              <span>
                your path<span className="text-blood">.</span>
              </span>
            </span>
          </h2>
          <p className="max-w-sm text-base leading-relaxed text-paper/60 lg:mb-4">
            Three programs, one way. Each class is shaped around the age and stage of the student, so everyone trains
            with challenge and care.
          </p>
        </div>
      </header>

      <div className="relative">
        {programs.map((p, i) => (
          <ProgramPanel key={p.id} program={p} total={programs.length} last={i === programs.length - 1} />
        ))}
      </div>
    </section>
  );
}

function ProgramPanel({ program: p, total, last }: { program: Program; total: number; last: boolean }) {
  const ages = formatAges(p.ages);

  const align =
    p.layout === "right"
      ? "lg:items-end lg:text-right"
      : p.layout === "bottom"
        ? "lg:items-stretch"
        : "lg:items-start";

  const shade =
    p.layout === "right"
      ? "bg-gradient-to-l from-ink/95 via-ink/55 to-ink/10"
      : p.layout === "bottom"
        ? "bg-gradient-to-t from-ink via-ink/50 to-ink/10"
        : "bg-gradient-to-r from-ink/95 via-ink/50 to-ink/5";

  return (
    <article
      data-panel
      id={p.id}
      aria-labelledby={`${p.id}-title`}
      className={`relative lg:sticky lg:top-0 lg:h-[100svh] ${last ? "" : ""}`}
    >
      <div data-panel-inner className="group relative min-h-[100svh] overflow-hidden bg-ink lg:h-full lg:min-h-0">
        <div className="absolute inset-0 overflow-hidden">
          <div data-panel-img className="absolute -inset-y-[10%] inset-x-0">
            <Image
              src={p.image}
              alt={p.imageAlt}
              fill
              sizes="100vw"
              style={p.imagePosition ? { objectPosition: p.imagePosition } : undefined}
              className="object-cover object-[50%_30%] transition-transform duration-[1.6s] ease-[var(--ease-dojo)] group-hover:scale-[1.04]"
            />
          </div>
          <div className={`absolute inset-0 ${shade}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent lg:hidden" />
        </div>
        <div aria-hidden className="grain pointer-events-none absolute inset-0 overflow-hidden" />
        <div data-panel-dim aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-ink opacity-0" />

        {/* Oversized kanji */}
        <span
          aria-hidden
          className={`pointer-events-none absolute top-24 select-none font-display text-[42vw] font-extrabold leading-none text-paper/[0.06] lg:top-1/2 lg:-translate-y-1/2 lg:text-[30vw] ${
            p.layout === "right" ? "left-[2vw]" : "right-[2vw]"
          }`}
        >
          {p.kanji}
        </span>

        <div
          className={`relative mx-auto flex min-h-[100svh] max-w-[1840px] flex-col justify-end px-5 pb-12 pt-32 md:px-10 md:pb-16 lg:h-full lg:min-h-0 xl:px-24 ${align}`}
        >
          {/* Index rail */}
          <div
            data-reveal
            className={`absolute top-28 flex items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-paper/60 md:top-32 ${
              p.layout === "right" ? "left-5 md:left-10 xl:left-24" : "right-5 md:right-10 xl:right-24"
            }`}
          >
            <span className="text-paper">{p.index}</span>
            <span className="h-px w-12 bg-paper/30" />
            <span>0{total}</span>
          </div>

          <p data-reveal className="mb-6 inline-flex w-fit items-center gap-3 border border-paper/20 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.28em]">
            <span className="h-1.5 w-1.5 rounded-full bg-blood" aria-hidden />
            {ages}
          </p>

          <h3
            id={`${p.id}-title`}
            data-reveal
            className={`font-display font-extrabold uppercase leading-[0.85] tracking-[-0.045em] ${
              p.layout === "bottom" ? "text-[9.6vw] lg:text-[10vw]" : "text-[9.6vw] lg:text-[6.2vw]"
            }`}
          >
            {p.name.split(" ").map((w, i) => (
              <span key={w} className={`block ${i === 1 && p.layout !== "bottom" ? "lg:pl-[0.5em]" : ""}`}>
                {w}
              </span>
            ))}
          </h3>

          <div
            className={`mt-8 grid gap-8 md:mt-10 ${
              p.layout === "bottom" ? "lg:grid-cols-[1.1fr_1fr_auto] lg:items-end lg:gap-16" : "max-w-xl"
            }`}
          >
            <p data-reveal className="text-base leading-relaxed text-paper/75 md:text-lg">
              {p.lead}
            </p>
            <ul data-reveal className={`grid grid-cols-2 gap-x-6 gap-y-3 ${p.layout === "right" ? "lg:justify-items-end" : ""}`}>
              {p.focus.map((f) => (
                <li key={f} className={`flex items-center gap-3 text-sm text-paper/90 ${p.layout === "right" ? "lg:flex-row-reverse" : ""}`}>
                  <span aria-hidden className="h-px w-5 shrink-0 bg-blood" />
                  {f}
                </li>
              ))}
            </ul>
            <div data-reveal className={p.layout === "right" ? "lg:justify-self-end" : ""}>
              <a href="#book" className="btn btn-ghost on-dark" aria-label={`Book a trial class: ${p.name}`}>
                Book a trial <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
