"use client";

import Image from "next/image";
import { useRef } from "react";
import { images } from "@/content/site";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

const HEADLINE = [
  { words: ["EVERY", "BLACK", "BELT"], shift: -6 },
  { words: ["WAS", "ONCE"], shift: 8 },
  { words: ["A", "BEGINNER."], shift: -3 },
];

const PRINCIPLES = [
  { kanji: "礼", romaji: "Rei", title: "Respect", text: "We bow on and off the mat: to the dojo, to our teachers, to each other." },
  { kanji: "忍", romaji: "Nin", title: "Perseverance", text: "Progress is quiet and slow. We return to the basics, again and again." },
  { kanji: "心", romaji: "Shin", title: "Spirit", text: "Karate shapes character first. Strength follows a calm, clear mind." },
];

export function Philosophy() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Dark → warm white
        gsap.fromTo(
          root.current,
          { backgroundColor: "#0B0B0D", color: "#F5F3EF" },
          {
            backgroundColor: "#F5F3EF",
            color: "#0B0B0D",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 75%", end: "top 10%", scrub: true },
          },
        );

        // Word-by-word reveal tied to scroll
        gsap.fromTo(
          "[data-word]",
          // y is pinned to 0 at both ends: otherwise GSAP can bake the starting yPercent into a
          // pixel y on refresh, leaving every word 30% low and clipped by its mask.
          { opacity: 0.1, y: 0, yPercent: 30 },
          {
            opacity: 1,
            y: 0,
            yPercent: 0,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: { trigger: "[data-headline]", start: "top 80%", end: "bottom 45%", scrub: 0.6 },
          },
        );

        // Lines drift horizontally in opposite directions
        gsap.utils.toArray<HTMLElement>("[data-shift]").forEach((el) => {
          const shift = Number(el.dataset.shift);
          gsap.fromTo(
            el,
            { xPercent: shift },
            {
              xPercent: -shift * 0.4,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        // Image: clip reveal + inner parallax
        gsap.fromTo(
          "[data-ph-frame]",
          { clipPath: "inset(18% 12% 18% 12%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: "[data-ph-frame]", start: "top 90%", end: "center 55%", scrub: true },
          },
        );
        gsap.fromTo(
          "[data-ph-img]",
          { yPercent: -10, scale: 1.2 },
          {
            yPercent: 10,
            scale: 1.05,
            ease: "none",
            scrollTrigger: { trigger: "[data-ph-frame]", start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        gsap.fromTo(
          "[data-ph-kanji]",
          { yPercent: 25 },
          { yPercent: -25, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );

        gsap.from("[data-stamp]", {
          scale: 1.8,
          rotate: -24,
          opacity: 0,
          duration: 0.7,
          ease: "back.out(2)",
          scrollTrigger: { trigger: "[data-stamp]", start: "top 85%" },
        });

        gsap.from("[data-principle]", {
          y: 50,
          opacity: 0,
          duration: 1,
          stagger: 0.14,
          scrollTrigger: { trigger: "[data-principles]", start: "top 80%" },
        });
        gsap.from("[data-rule]", {
          scaleX: 0,
          transformOrigin: "left",
          duration: 1.2,
          stagger: 0.14,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-principles]", start: "top 80%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="philosophy"
      aria-labelledby="philosophy-title"
      className="relative overflow-hidden bg-paper py-28 text-ink md:py-44"
    >
      {/* Background kanji: shoshin, "beginner's mind" */}
      <div
        data-ph-kanji
        aria-hidden
        className="vertical pointer-events-none absolute -right-6 top-10 select-none font-display text-[38vw] font-extrabold leading-none opacity-[0.045] md:right-4 md:text-[22vw]"
      >
        初心
      </div>

      <div className="relative mx-auto max-w-[1840px] px-5 md:px-10 xl:px-24">
        <div className="mb-14 flex items-center justify-between md:mb-20">
          <p className="t-eyebrow flex items-center gap-3 opacity-60">
            <span className="text-blood">02</span>
            <span className="h-px w-10 bg-current opacity-40" />
            The Philosophy
          </p>
          <div
            data-stamp
            role="img"
            aria-label="Shoshin: beginner's mind"
            className="grid h-14 w-14 place-items-center bg-blood font-display text-[13px] font-bold leading-[1.05] text-white md:h-16 md:w-16"
          >
            <span className="text-center">
              初
              <br />心
            </span>
          </div>
        </div>

        <h2 id="philosophy-title" data-headline className="t-huge uppercase">
          {HEADLINE.map((line, i) => (
            <span
              key={i}
              data-shift={line.shift}
              className={`block ${i === 1 ? "md:pl-[14vw]" : ""} ${i === 2 ? "md:pl-[4vw]" : ""}`}
            >
              {line.words.map((w) => (
                <span key={w} className="inline-block overflow-hidden pr-[0.22em] align-top">
                  <span data-word className={`inline-block ${w === "BEGINNER." ? "text-blood" : ""}`}>
                    {w}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h2>

        <div className="mt-20 grid gap-14 md:mt-32 md:grid-cols-12 md:gap-10">
          <figure className="md:col-span-5 md:col-start-1">
            <div data-ph-frame className="relative aspect-[3/4] overflow-hidden bg-ink">
              <div data-ph-img className="absolute inset-0">
                <Image
                  src={images.philosophy}
                  alt="Hands tying a worn white belt around a karate gi"
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <figcaption className="mt-4 flex justify-between text-[11px] uppercase tracking-[0.25em] opacity-50">
              <span>Shoshin — 初心</span>
              <span>Beginner&apos;s mind</span>
            </figcaption>
          </figure>

          <div className="flex min-w-0 flex-col justify-between md:col-span-6 md:col-start-7 md:pt-24">
            <div className="max-w-xl">
              <p className="font-display text-2xl font-semibold leading-tight tracking-tight md:text-[2.1rem]">
                Karate is not about the belt around your waist. It is about who you become while earning it.
              </p>
              <p className="mt-8 text-base leading-relaxed opacity-65 md:text-lg">
                At Kairo Dojo, every class begins and ends with a bow. Between them, students learn to stand tall,
                breathe steadily and face difficulty with composure. Skills that follow them long after they leave
                the mat.
              </p>
            </div>

            <ul data-principles className="mt-16 md:mt-24">
              {PRINCIPLES.map((p) => (
                <li key={p.kanji} data-principle className="relative grid grid-cols-[3.5rem_minmax(0,1fr)] gap-4 py-7 md:grid-cols-[6rem_minmax(0,1fr)] md:gap-5">
                  <span data-rule aria-hidden className="absolute inset-x-0 top-0 h-px bg-current opacity-20" />
                  <span aria-hidden className="font-display text-5xl font-bold leading-none md:text-6xl">
                    {p.kanji}
                  </span>
                  <div>
                    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-display text-xl font-bold uppercase tracking-tight">{p.title}</span>
                      <span className="text-xs uppercase tracking-[0.3em] text-blood">{p.romaji}</span>
                    </p>
                    <p className="mt-2 max-w-md text-sm leading-relaxed opacity-60 md:text-base">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
