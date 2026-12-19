"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ElevateLogo } from "./elevate/ElevateLogo";
import { getLenis } from "./SmoothScroll";
import { nav, contact } from "@/content/elevate";
import { gsap, MQ } from "@/lib/gsap";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  // Transparent over the hero, solid after; hides while scrolling down.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 480 && y > last + 2 ? true : y < last - 2 ? false : (h) => h);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Which section is in the middle of the viewport (desktop link indicator)
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const targets = nav
      .map((n) => document.querySelector<HTMLElement>(n.href))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
          else setActive((a) => (a === `#${e.target.id}` ? null : a));
        });
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  // Mobile menu timeline: built on the first open, not at load. Building it at load cost
  // 260–360ms on a throttled CPU for a menu most visitors never open (and that does not
  // exist on wide screens). Its fromTo() steps render their start state on creation, so the
  // first open looks exactly like every later one.
  const menuCtx = useRef<gsap.Context | null>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {}, menuRef);
    menuCtx.current = ctx;
    return () => {
      ctx.revert();
      menuCtx.current = null;
      tl.current = null;
    };
  }, []);

  useEffect(() => {
    if (open) {
      // Durations follow the motion preference at the moment of opening.
      const d = window.matchMedia(MQ.motion).matches ? 1 : 0.001;
      if (tl.current && tl.current.data !== d) {
        tl.current.revert();
        tl.current = null;
      }
      if (!tl.current) {
        menuCtx.current?.add(() => {
          tl.current = gsap
            .timeline({ paused: true, data: d })
            .set(menuRef.current, { visibility: "visible" })
            .fromTo(menuRef.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8 * d, ease: "expo.inOut" })
            .fromTo("[data-menu-item]", { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.8 * d, ease: "expo.out" }, "-=0.35")
            .fromTo("[data-menu-foot]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 * d }, "-=0.5");
        });
      }
      tl.current?.timeScale(1).play();
      getLenis()?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      tl.current?.timeScale(1.6).reverse();
      getLenis()?.start();
      document.documentElement.style.overflow = "";
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        data-nav
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-700 ease-[var(--ease-dojo)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${scrolled && !open ? "border-b border-white/8 bg-ink/75 backdrop-blur-xl" : "border-b border-transparent"}`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-[72px] max-w-[1840px] items-center justify-between px-5 md:h-[84px] md:px-10"
        >
          <a href="#top" aria-label="Elevate Academy — back to top" className="relative z-[60] text-paper">
            <ElevateLogo />
          </a>

          <ul className="hidden items-center gap-10 xl:flex">
            {nav.map((item) => {
              const isActive = active === item.href;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    className={`u-link relative py-1 text-[12px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 hover:text-paper ${
                      isActive ? "text-paper" : "text-paper/70"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`absolute -left-3.5 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-blood transition-[opacity,transform] duration-500 ease-[var(--ease-dojo)] ${
                        isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                      }`}
                    />
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <a href="#book" className="btn btn-red hidden !py-3.5 sm:inline-flex">
              Free class
              <ArrowUpRight size={14} aria-hidden />
            </a>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative z-[60] grid h-12 w-12 place-items-center xl:hidden"
            >
              <span className="relative block h-3 w-7">
                <span
                  className={`absolute left-0 top-0 h-px w-full bg-paper transition-transform duration-500 ease-[var(--ease-dojo)] ${
                    open ? "translate-y-[6px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 right-0 h-px bg-paper transition-all duration-500 ease-[var(--ease-dojo)] ${
                    open ? "w-full -translate-y-[5px] -rotate-45" : "w-4"
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className="invisible fixed inset-0 z-40 flex flex-col justify-between bg-ink px-5 pb-8 pt-28 md:px-10 xl:hidden"
      >
        <div aria-hidden className="pointer-events-none absolute -right-24 top-24 h-[70vw] w-[70vw] rounded-full border border-white/5" />
        <ul className="relative space-y-1">
          {nav.map((item, i) => (
            <li key={item.href} className="line-mask">
              <a
                data-menu-item
                href={item.href}
                onClick={() => setOpen(false)}
                className="group flex items-baseline gap-3 py-3 font-display md:py-2 text-[6.4vw] font-extrabold uppercase leading-[1] tracking-[-0.04em] text-paper md:text-[5.4vw]"
              >
                <span className="font-sans text-xs font-medium tracking-[0.2em] text-blood">0{i + 1}</span>
                <span className="transition-transform duration-500 group-hover:translate-x-3">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div data-menu-foot className="relative flex flex-col gap-6 border-t border-white/10 pt-6 sm:flex-row sm:items-end sm:justify-between">
          <a href="#book" onClick={() => setOpen(false)} className="btn btn-red self-start">
            Book your free class <ArrowUpRight size={14} aria-hidden />
          </a>
          <div className="text-sm text-paper/60">
            <a href={contact.phoneHref} className="u-link block text-paper">
              {contact.phone}
            </a>
            <span className="mt-1 block">{contact.address}</span>
          </div>
        </div>
      </div>
    </>
  );
}
