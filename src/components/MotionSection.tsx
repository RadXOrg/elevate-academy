"use client";

import { useRef, type ComponentProps } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

type Kind = "disciplines" | "levels";

/**
 * A <section> that only adds scroll motion to server-rendered content.
 * Its children stay server components: only this thin wrapper is a client component.
 *
 * Setup is lazy. Each block's tweens and ScrollTriggers are created when it comes within
 * one viewport of the screen, not at load. Creating them all at once cost two ~1.2s tasks
 * on a throttled phone (every immediate-render read forced a fresh style/layout pass, and
 * reading inside the content-visibility:auto levels block forced Chrome to lay it out early).
 * The block is still offscreen when its "from" state is applied, so nothing visibly changes.
 */
export function MotionSection({ kind, children, ...props }: { kind: Kind } & ComponentProps<"section">) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(root.current ?? undefined);
      if (kind === "disciplines") disciplines(mm, root.current!);
      else levels(mm, root.current!);
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} {...props}>
      {children}
    </section>
  );
}

/**
 * Runs `setup(el)` for each target once it is within one viewport of the screen (above or
 * below, so deep links and reverse scrolling work), inside the matchMedia context so
 * mm.revert() still cleans it up. Returns the disconnect function.
 */
function whenNear(ctx: gsap.Context, targets: Element[], setup: (el: HTMLElement) => void) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        ctx.add(() => setup(e.target as HTMLElement));
      }
    },
    { rootMargin: "100% 0px 100% 0px" },
  );
  targets.forEach((t) => io.observe(t));
  return () => io.disconnect();
}

/** Phones and tablets: a light parallax on each chapter photo and a text reveal. */
function disciplines(mm: gsap.MatchMedia, root: HTMLElement) {
  mm.add(MQ.mobile, (ctx) =>
    whenNear(ctx, Array.from(root.querySelectorAll("[data-chapter]")), (ch) => {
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
    }),
  );
}

/** Belts unroll from their knot; the level track slides in. */
function levels(mm: gsap.MatchMedia, root: HTMLElement) {
  mm.add(MQ.motion, (ctx) =>
    whenNear(ctx, Array.from(root.querySelectorAll("[data-belts], [data-levels]")), (block) => {
      if (block.matches("[data-belts]")) {
        const items = block.querySelectorAll("[data-belt-item]");
        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 30 },
          { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: block, start: "top 80%" } },
        );
        gsap.fromTo(
          block.querySelectorAll("[data-belt-item] svg"),
          { clipPath: "inset(0% 50% 0% 50%)" },
          { clipPath: "inset(0% 0% 0% 0%)", stagger: 0.08, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: block, start: "top 80%" } },
        );
      } else {
        gsap.fromTo(
          block.querySelectorAll("[data-level]"),
          { autoAlpha: 0, x: -20 },
          { autoAlpha: 1, x: 0, stagger: 0.1, duration: 0.8, scrollTrigger: { trigger: block, start: "top 80%" } },
        );
      }
    }),
  );
}
