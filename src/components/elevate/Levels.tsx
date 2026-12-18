"use client";

import { useRef } from "react";
import { Belt } from "@/components/Belt";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { beltsArePlaceholder, levels, taekwondoBelts } from "@/content/elevate";

/**
 * Levels & progression. Belts belong to Taekwondo only (reusing the KAIRO SVG belt);
 * boxing and kickboxing progress by level and group, shown as a separate track so no
 * belt system is implied for them.
 */
export function Levels() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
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
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="levels" aria-labelledby="levels-title" className="relative bg-ink text-paper">
      <div className="mx-auto max-w-[1840px] px-5 py-24 md:px-10 md:py-36">
        <p className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/60">
          <span className="text-blood">04</span>
          <span className="h-px w-10 bg-paper/30" />
          Levels &amp; progression
        </p>
        <h2 id="levels-title" className="max-w-[14ch] font-display text-[min(8.8vw,clamp(2.2rem,5.6vw,6rem))] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
          Progress is earned<span className="text-blood">.</span>
        </h2>

        <div className="mt-16 grid gap-16 lg:grid-cols-12 lg:gap-10">
          {/* Taekwondo — belts */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
              <h3 className="font-display text-xl font-bold uppercase tracking-[0.02em]">Taekwondo</h3>
              <span className="text-[11px] uppercase tracking-[0.24em] text-paper/60">Belt progression</span>
            </div>
            <ol data-belts className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
              {taekwondoBelts.map((b, i) => (
                <li key={b.name} data-belt-item>
                  <div className="relative -mx-2 aspect-[1600/350] overflow-hidden">
                    <Belt color={b.color} className="absolute inset-0 h-full w-full" />
                  </div>
                  <p className="mt-3 flex items-baseline gap-3">
                    <span className="text-[10px] tracking-[0.2em] text-paper/50">0{i + 1}</span>
                    <span className="font-display text-base font-bold uppercase tracking-[0.04em]">{b.name}</span>
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-paper/65">{b.message}</p>
                </li>
              ))}
            </ol>
            {beltsArePlaceholder && (
              <p className="mt-8 border-l-2 border-blood pl-4 text-xs leading-relaxed text-paper/60">
                Placeholder: a common World Taekwondo coloured-belt order is shown. The academy&apos;s own grading sequence is to be confirmed.
              </p>
            )}
          </div>

          {/* Boxing & kickboxing — levels, not belts */}
          {levels.map((l) => (
            <div key={l.discipline} className="lg:col-span-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
                <h3 className="font-display text-xl font-bold uppercase tracking-[0.02em]">{l.discipline}</h3>
                <span className="text-[11px] uppercase tracking-[0.24em] text-paper/60">{l.system}</span>
              </div>
              <ol data-levels className="mt-8">
                {l.steps.map((s, i) => (
                  <li key={s.label} data-level className="relative border-l border-white/15 pb-8 pl-7 last:pb-0">
                    <span aria-hidden className={`absolute -left-[5px] top-1.5 h-[9px] w-[9px] rounded-full ${i === l.steps.length - 1 ? "bg-blood" : "bg-paper"}`} />
                    <p className="font-display text-base font-bold uppercase tracking-[0.04em]">{s.label}</p>
                    <p className="mt-1 text-sm leading-relaxed text-paper/65">{s.text}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-xs leading-relaxed text-paper/55">
                Boxing and kickboxing do not use the Taekwondo belt system. Progress is tracked through technique, conditioning and sparring.
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
