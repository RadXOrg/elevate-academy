"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { disciplines } from "@/content/elevate";

/**
 * The disciplines for phones, tablets and reduced-motion visitors: normal scrolling,
 * no pin. Each discipline is a full-height chapter with a light parallax and a reveal.
 * Hidden on large screens with motion, where the cinematic layers in <Arena/> take over.
 */
export function DisciplinesList() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.mobile, () => {
        gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((ch) => {
          gsap.fromTo(
            ch.querySelector("[data-ch-img]"),
            { scale: 1.18 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: ch, start: "top bottom", end: "bottom top", scrub: true } },
          );
          gsap.fromTo(
            ch.querySelectorAll("[data-ch-l] > span"),
            { y: 0, yPercent: 110 },
            { yPercent: 0, stagger: 0.08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ch, start: "top 65%" } },
          );
          gsap.fromTo(
            ch.querySelectorAll("[data-ch-f]"),
            { autoAlpha: 0, y: 16 },
            { autoAlpha: 1, y: 0, stagger: 0.07, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: ch, start: "top 60%" } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="disciplines" aria-labelledby="disciplines-title" className="arena-list relative bg-ink text-paper">
      <header className="mx-auto max-w-[1840px] px-5 pb-10 pt-24 md:px-10 md:pt-32">
        <p className="rm-only mb-4 font-display text-[clamp(2.2rem,8vw,6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
          Welcome to Elevate<span className="text-blood">.</span>
        </p>
        <p className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/70">
          <span className="text-blood">02</span>
          <span className="h-px w-10 bg-paper/30" />
          Where discipline meets ambition
        </p>
        <h2 id="disciplines-title" className="font-display text-[clamp(2rem,7vw,5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.04em]">
          Four ways to train.
        </h2>
      </header>

      {disciplines.map((d) => (
        <article
          key={d.key}
          data-chapter
          aria-labelledby={`ch-${d.key}`}
          className="relative flex min-h-[92svh] items-end overflow-hidden border-t border-white/10"
        >
          <div className="absolute inset-0">
            <div data-ch-img className="absolute inset-0">
              <Image src={d.image} alt={d.imageAlt} fill sizes="100vw" className="object-cover" style={{ objectPosition: d.focus }} />
            </div>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/10" />
          </div>
          <div className="relative mx-auto w-full max-w-[1840px] px-5 pb-14 pt-40 md:px-10 md:pb-20">
            <p data-ch-f className="mb-5 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/75">
              <span className="text-blood">{d.index}</span>
              <span className="h-px w-10 bg-paper/30" />
              {d.name}
            </p>
            <h3 id={`ch-${d.key}`} className="font-display text-[clamp(1.7rem,8.6vw,6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
              <span data-ch-l className="line-mask">
                <span>
                  {d.headline.replace(/\.$/, "")}
                  <span className="text-blood">.</span>
                </span>
              </span>
            </h3>
            <p data-ch-f className="mt-6 max-w-[34rem] text-[15px] leading-relaxed text-paper/80">
              {d.copy}
            </p>
            <ul data-ch-f className="mt-5 flex flex-wrap gap-2">
              {d.includes.map((x) => (
                <li key={x} className="border border-paper/25 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-paper/85">
                  {x}
                </li>
              ))}
            </ul>
            <a data-ch-f href="#schedule" className="u-link mt-7 inline-flex items-center gap-2 py-2 text-[12px] font-semibold uppercase tracking-[0.24em]">
              {d.key === "personal" ? "Arrange a session" : "See class times"} <ArrowRight size={13} aria-hidden />
            </a>
          </div>
        </article>
      ))}
    </section>
  );
}
