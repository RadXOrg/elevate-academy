"use client";

import Image from "next/image";
import { useRef } from "react";
import { instructors, type Instructor } from "@/content/site";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

export function Sensei() {
  const root = useRef<HTMLElement>(null);
  const [lead, ...rest] = instructors;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-ss-head] [data-line] > span", {
          yPercent: 110,
          duration: 1.2,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-ss-head]", start: "top 75%" },
        });

        gsap.utils.toArray<HTMLElement>("[data-profile]").forEach((card) => {
          const frame = card.querySelector("[data-ss-frame]");
          const img = card.querySelector("[data-ss-img]");
          gsap
            .timeline({ scrollTrigger: { trigger: card, start: "top 72%" } })
            .fromTo(frame, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" })
            .fromTo(img, { scale: 1.35 }, { scale: 1.06, duration: 2, ease: "expo.out" }, 0.25)
            .from(card.querySelectorAll("[data-ss-rule]"), { scaleX: 0, transformOrigin: "left", duration: 1.2, stagger: 0.1, ease: "expo.out" }, 0.6)
            .from(card.querySelectorAll("[data-ss-text]"), { y: 36, opacity: 0, duration: 1, stagger: 0.07, ease: "expo.out" }, 0.7);

          // Slow drift inside the frame for depth
          gsap.fromTo(
            img,
            { yPercent: -4 },
            { yPercent: 4, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });

      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="instructors"
      aria-labelledby="instructors-title"
      className="relative overflow-hidden bg-paper pb-24 pt-28 text-ink md:pb-32 md:pt-44"
    >
      <div className="relative mx-auto max-w-[1840px] px-5 md:px-10 xl:px-24">
        <header data-ss-head className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="t-eyebrow mb-10 flex items-center gap-3 text-ink/55">
              <span className="text-blood">05</span>
              <span className="h-px w-10 bg-ink/30" />
              Meet the Sensei
            </p>
            <h2 id="instructors-title" className="t-huge uppercase">
              <span data-line className="line-mask">
                <span>Guided by</span>
              </span>
              <span data-line className="line-mask md:pl-[8vw]">
                <span>
                  experience<span className="text-blood">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="max-w-sm self-end text-base leading-relaxed text-ink/60 lg:col-span-4 lg:justify-self-end">
            &ldquo;Sensei&rdquo; means &ldquo;one who has gone before.&rdquo; Our instructors teach the way they were taught:
            patiently, precisely and by example.
          </p>
        </header>

        {/* Lead instructor: the dominant portrait */}
        <article data-profile className="mt-20 grid grid-cols-[minmax(0,1fr)] gap-10 md:mt-32 md:grid-cols-12 md:gap-8">
          <Portrait ins={lead} index={1} className="md:col-span-7" aspect="aspect-[4/5] lg:aspect-[5/6]" sizes="(min-width: 768px) 58vw, 100vw" />
          <Details ins={lead} index={1} className="md:col-span-5 md:col-start-8 md:self-end md:pb-4" large />
        </article>

        {/* Supporting instructors: smaller, reversed, offset */}
        {rest.map((ins, i) => (
          <article key={i} data-profile className="mt-24 grid grid-cols-[minmax(0,1fr)] gap-10 md:mt-40 md:grid-cols-12 md:gap-8">
            <Details ins={ins} index={i + 2} className="order-2 md:order-1 md:col-span-4 md:col-start-2 md:self-center" />
            <Portrait
              ins={ins}
              index={i + 2}
              className="order-1 md:order-2 md:col-span-5 md:col-start-7"
              aspect="aspect-[3/4]"
              sizes="(min-width: 768px) 42vw, 100vw"
            />
          </article>
        ))}
      </div>
    </section>
  );
}

function Portrait({
  ins,
  index,
  className,
  aspect,
  sizes,
}: {
  ins: Instructor;
  index: number;
  className: string;
  aspect: string;
  sizes: string;
}) {
  return (
    <figure className={className}>
      <div data-ss-frame className={`group relative overflow-hidden bg-ink ${aspect}`}>
        <div data-ss-img className="absolute inset-0 scale-[1.06]">
          <Image
            src={ins.image}
            alt={ins.imageAlt}
            fill
            sizes={sizes}
            className="object-cover object-top transition-transform duration-[1.4s] ease-[var(--ease-dojo)] group-hover:scale-[1.035]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
        <span className="absolute bottom-5 left-5 font-display text-[11px] font-bold tracking-[0.3em] text-paper/80">
          {String(index).padStart(2, "0")} — {ins.role.toUpperCase()}
        </span>
        <span aria-hidden className="absolute bottom-0 left-0 h-[3px] w-0 bg-blood transition-[width] duration-700 ease-[var(--ease-dojo)] group-hover:w-full" />
      </div>
    </figure>
  );
}

function Details({ ins, index, className, large }: { ins: Instructor; index: number; className: string; large?: boolean }) {
  return (
    <div className={className}>
      <p data-ss-text className="font-display text-[11px] font-bold tracking-[0.3em] text-ink/60">
        {String(index).padStart(2, "0")}
      </p>
      <p data-ss-text className="t-eyebrow mt-6 text-blood">
        {ins.role}
      </p>
      <h3
        data-ss-text
        className={`mt-4 font-display font-extrabold uppercase [overflow-wrap:break-word] leading-[0.92] tracking-[-0.03em] ${
          large ? "text-[clamp(1.4rem,2.7vw,3.5rem)]" : "text-[clamp(1.35rem,2.1vw,2.6rem)]"
        }`}
      >
        {ins.name}
      </h3>
      <span data-ss-rule aria-hidden className="mt-8 block h-px w-full bg-ink/15" />
      <p data-ss-text className="mt-8 max-w-md text-[15px] leading-relaxed text-ink/65">
        {ins.bio}
      </p>
      <dl className="mt-10 grid grid-cols-2 gap-6">
        {[
          ["Rank", ins.rank],
          ["Experience", ins.experience],
        ].map(([k, v]) => (
          <div key={k} className="relative pt-4">
            <span data-ss-rule aria-hidden className="absolute inset-x-0 top-0 h-px bg-ink/15" />
            <dt data-ss-text className="text-[10px] uppercase tracking-[0.28em] text-ink/60">
              {k}
            </dt>
            <dd data-ss-text className="mt-1.5 font-display text-lg font-semibold">
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
