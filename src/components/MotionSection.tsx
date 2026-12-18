"use client";

import { useRef, type ComponentProps } from "react";
import { gsap, useGSAP, MQ, onIdle } from "@/lib/gsap";

type Kind = "disciplines" | "levels";

/**
 * A <section> that only adds scroll motion to server-rendered content.
 * Its children stay server components, so React does not hydrate their markup
 * (the belts' SVG, the discipline chapters): only this thin wrapper is a client component.
 * Setup is below the fold on load, so it runs when the main thread is idle.
 */
export function MotionSection({ kind, children, ...props }: { kind: Kind } & ComponentProps<"section">) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(root.current ?? undefined);
      const cancel = onIdle(() => (kind === "disciplines" ? disciplines(mm) : levels(mm)));
      return () => {
        cancel();
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} {...props}>
      {children}
    </section>
  );
}

/** Phones and tablets: a light parallax on each chapter photo and a text reveal. */
function disciplines(mm: gsap.MatchMedia) {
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
}

/** Belts unroll from their knot; the level track slides in. */
function levels(mm: gsap.MatchMedia) {
  mm.add(MQ.motion, () => {
    gsap.fromTo(
      "[data-belt-item]",
      { autoAlpha: 0, y: 30 },
      { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: "[data-belts]", start: "top 80%" } },
    );
    gsap.fromTo(
      "[data-belt-item] svg",
      { clipPath: "inset(0% 50% 0% 50%)" },
      { clipPath: "inset(0% 0% 0% 0%)", stagger: 0.08, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: "[data-belts]", start: "top 80%" } },
    );
    gsap.fromTo(
      "[data-level]",
      { autoAlpha: 0, x: -20 },
      { autoAlpha: 1, x: 0, stagger: 0.1, duration: 0.8, scrollTrigger: { trigger: "[data-levels]", start: "top 80%" } },
    );
  });
}
