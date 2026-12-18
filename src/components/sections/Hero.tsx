"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowRight, ArrowDown } from "lucide-react";
import { LogoMark } from "../Logo";
import { images, brand } from "@/content/site";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

const LINES = [
  { word: "DISCIPLINE", indent: "" },
  { word: "STRENGTH", indent: "md:pl-[8vw]" },
  { word: "RESPECT", indent: "md:pl-[16vw]" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });

        // Brand mark, then straight into the image: the headline lands within ~2s.
        intro
          .set("[data-curtain]", { autoAlpha: 1 })
          .fromTo("[data-curtain-mark]", { scale: 0.7, rotate: -90, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.8 })
          .fromTo("[data-curtain-mark] circle", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, ease: "back.out(3)" }, "-=0.4")
          .fromTo("[data-curtain-word]", { yPercent: 110 }, { yPercent: 0, duration: 0.6 }, "-=0.5")
          .to("[data-curtain]", { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, "+=0.05")
          .fromTo("[data-hero-img]", { scale: 1.28 }, { scale: 1.08, duration: 2.4, ease: "expo.out" }, "-=0.7")
          .fromTo(
            "[data-hero-line] > span",
            { yPercent: 105, y: 0, rotate: 2.5, transformOrigin: "0% 100%" },
            { yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.1 },
            "-=2.0",
          )
          .fromTo("[data-hero-dot]", { scale: 0 }, { scale: 1, duration: 0.6, stagger: 0.1, ease: "back.out(4)" }, "-=0.75")
          .to("[data-hero-fade]", { opacity: 1, duration: 1, stagger: 0.08 }, "-=1.0")
          .fromTo(document.querySelector("[data-nav]"), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 1 }, "-=1.1")
          .set("[data-curtain]", { display: "none" })
          // After the entrance: a slow, barely-there push-in keeps the frame alive.
          .to("[data-hero-img]", { scale: 1.13, duration: 18, ease: "sine.inOut", repeat: -1, yoyo: true });

        // Scroll: image drifts and the headline lifts away.
        gsap.to("[data-hero-media]", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-copy]", {
          yPercent: -22,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        // Pointer depth (desktop only): image and haze drift in opposite directions
        const desktop = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
        let onMove: ((e: PointerEvent) => void) | null = null;
        if (desktop) {
          const imgX = gsap.quickTo("[data-hero-img]", "x", { duration: 1.4, ease: "power3" });
          const imgY = gsap.quickTo("[data-hero-img]", "y", { duration: 1.4, ease: "power3" });
          const hzX = gsap.quickTo("[data-hero-haze]", "x", { duration: 2, ease: "power3" });
          const ltX = gsap.quickTo("[data-hero-light]", "x", { duration: 1.6, ease: "power3" });
          onMove = (e) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            imgX(nx * -22);
            imgY(ny * -14);
            hzX(nx * 40);
            ltX(nx * 18);
          };
          root.current?.addEventListener("pointermove", onMove);
        }
        const el = root.current;

        gsap.to("[data-hero-shade]", {
          opacity: 0.85,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });

        return () => {
          if (onMove) el?.removeEventListener("pointermove", onMove);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-ink text-paper"
    >
      {/* Intro curtain */}
      <div
        data-curtain
        aria-hidden
        className="invisible fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-ink"
      >
        <span data-curtain-mark className="relative block h-24 w-24 text-paper md:h-32 md:w-32">
          <LogoMark className="h-full w-full" />
        </span>
        <span className="line-mask">
          <span data-curtain-word className="font-display text-sm font-bold tracking-[0.6em] text-paper/80">
            {brand.name}
          </span>
        </span>
      </div>

      {/* Media */}
      <div data-hero-media className="absolute inset-0 -z-10 will-change-transform">
        <div data-hero-img className="absolute inset-0 scale-[1.08]">
          <Image
            src={images.hero}
            alt="A karate practitioner in a white gi and black belt throws a punch in a dark dojo"
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[74%_28%]"
          />
        </div>
        {/* Rim light behind the subject */}
        <div
          data-hero-light
          className="absolute inset-0 mix-blend-screen"
          style={{ background: "radial-gradient(circle at 74% 30%, rgba(255,255,255,.13), transparent 34%)" }}
        />
        {/* Shape the frame: type side and floor fall into shadow, face and strike stay lit */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink from-5% via-ink/80 via-30% to-transparent to-70%" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink from-10% via-ink/70 via-35% to-transparent to-75%" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 to-transparent to-25%" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,transparent_40%,rgba(11,11,13,.65)_100%)]" />
        {/* Atmospheric haze */}
        <div data-hero-haze aria-hidden className="pointer-events-none absolute inset-0 mix-blend-screen">
          <div className="hero-haze absolute right-[2%] top-[8%] h-[55vmax] w-[55vmax] rounded-full bg-white/[0.05] blur-[110px]" />
          <div className="hero-haze-2 absolute right-[30%] top-[45%] h-[30vmax] w-[45vmax] rounded-full bg-white/[0.035] blur-[90px]" />
        </div>
        <div data-hero-shade className="absolute inset-0 bg-ink opacity-0" />
      </div>
      {/* Thin red light leak along the bottom edge */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blood/60 to-transparent" />
      <div aria-hidden className="grain grain-live pointer-events-none absolute inset-0 overflow-hidden" />

      {/* Side rail */}
      <div
        data-hero-fade
        aria-hidden
        className="vertical absolute left-6 top-1/2 hidden -translate-y-1/2 text-[11px] tracking-[0.5em] text-paper/60 xl:block"
      >
        空手道 — THE WAY OF THE EMPTY HAND
      </div>

      {/* Copy */}
      <div
        data-hero-copy
        className="relative mx-auto flex h-full max-w-[1840px] flex-col justify-end px-5 pb-10 pt-28 md:px-10 md:pb-14 xl:pl-24"
      >
        <p data-hero-fade className="t-eyebrow mb-6 flex items-center gap-3 text-paper/70 md:mb-8">
          <span className="h-px w-10 bg-blood" />
          Karate Academy · {brand.tagline}
        </p>

        <h1 id="hero-title" className="t-mega uppercase">
          {LINES.map((l) => (
            <span key={l.word} data-hero-line className={`line-mask ${l.indent}`}>
              <span>
                {l.word}
                <span data-hero-dot className="inline-block origin-[50%_80%] text-blood">
                  .
                </span>{" "}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[1fr_auto] md:items-end">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:gap-12">
            <p data-hero-fade className="max-w-[26ch] text-lg font-light leading-snug text-paper/80 md:text-xl">
              More than a sport. <span className="whitespace-nowrap text-paper">A way of life.</span>
            </p>
            <div data-hero-fade className="flex flex-wrap gap-3">
              <a href="#book" className="btn btn-red">
                Start your journey <ArrowRight size={14} aria-hidden />
              </a>
              <a href="#programs" className="btn btn-ghost on-dark">
                Explore programs
              </a>
            </div>
          </div>

          <a
            href="#philosophy"
            data-hero-fade
            className="group hidden items-center gap-4 self-end text-[10px] font-medium uppercase tracking-[0.4em] text-paper/60 md:flex"
            aria-label="Scroll to the philosophy section"
          >
            Scroll
            <span className="relative block h-14 w-px overflow-hidden bg-white/15">
              <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-blood" />
            </span>
            <ArrowDown size={12} className="opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
