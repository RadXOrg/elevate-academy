"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { ENSO_PATH } from "../Logo";
import { contact, images } from "@/content/site";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

export function FinalCta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          "[data-cta-enso]",
          { rotate: -120, scale: 0.75, opacity: 0 },
          {
            rotate: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true },
          },
        );
        gsap.fromTo(
          "[data-cta-bg]",
          { scale: 1.25 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } },
        );
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-cta-copy]", start: "top 75%" } })
          .from("[data-cta-copy] [data-line] > span", { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out" })
          .from("[data-cta-fade]", { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.5);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="book"
      aria-labelledby="book-title"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink py-32 text-paper"
    >
      <div data-cta-bg className="absolute inset-0 -z-20">
        <Image src={images.hero} alt="" fill sizes="100vw" className="object-cover object-[74%_28%] opacity-[0.22]" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/60 to-ink" />
      </div>
      <div aria-hidden className="grain pointer-events-none absolute inset-0 -z-10 overflow-hidden" />

      <svg
        data-cta-enso
        viewBox="0 0 100 100"
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 text-blood/15"
      >
        <path d={ENSO_PATH} fill="currentColor" />
      </svg>

      <div data-cta-copy className="mx-auto w-full max-w-[1840px] px-5 text-center md:px-10">
        <p data-cta-fade className="t-eyebrow mb-10 inline-flex items-center gap-3 text-paper/60">
          <span className="text-blood">07</span>
          <span className="h-px w-10 bg-paper/30" />
          Begin
        </p>
        <h2 id="book-title" className="t-huge uppercase">
          <span data-line className="line-mask">
            <span>Your journey</span>
          </span>
          <span data-line className="line-mask">
            <span>
              starts here<span className="text-blood">.</span>
            </span>
          </span>
        </h2>
        <p data-cta-fade className="mx-auto mt-10 max-w-md text-lg font-light leading-snug text-paper/75 md:text-xl">
          Take the first step toward strength, confidence, and discipline.
        </p>
        <div data-cta-fade className="mt-12 flex flex-wrap justify-center gap-3">
          <a href={contact.bookingHref} className="btn btn-red">
            Book your first class <ArrowRight size={14} aria-hidden />
          </a>
          <a href="#contact" className="btn btn-ghost on-dark">
            Contact the dojo
          </a>
        </div>
      </div>
    </section>
  );
}
