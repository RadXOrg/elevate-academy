"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * The live Lenis instance, read when it is needed (a click, opening the menu) rather than
 * held in React state: publishing it through state re-rendered the Arena and the Nav once
 * more right after hydration, for a value no render output depends on.
 */
let current: Lenis | null = null;
export const getLenis = () => current;

/**
 * Anchors that live inside a pinned scene have no box of their own to scroll to.
 * A scene registers a function returning the scroll position for such a hash.
 */
const scrollTargets = new Map<string, () => number | null>();
export function registerScrollTarget(hash: string, getY: () => number | null) {
  scrollTargets.set(hash, getY);
  return () => {
    if (scrollTargets.get(hash) === getY) scrollTargets.delete(hash);
  };
}

/**
 * Re-aims at a section once the page has settled under it. The sections above use
 * content-visibility:auto with a placeholder height; one that renders during or after the
 * jump swaps the placeholder for its real height. Chromium and Firefox keep the target in
 * place (scroll anchoring); WebKit has no scroll anchoring, so the target drifts (V1.2/V1.3:
 * /#coaches landed 36px short on desktop, ~680px on phones). At most two corrections, and
 * none once the visitor is scrolling.
 */
function settleOn(target: HTMLElement, lenis: Lenis | null, tries = 2) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (tries <= 0 || lenis?.isScrolling) return;
      if (Math.abs(target.getBoundingClientRect().top) <= 1) return;
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
      else target.scrollIntoView();
      window.setTimeout(() => settleOn(target, lenis, tries - 1), 250);
    }),
  );
}

/** Scrolls to an in-page anchor through Lenis when active, natively otherwise. */
export function scrollToHash(hash: string, lenis: Lenis | null, immediate = false) {
  const override = scrollTargets.get(hash)?.();
  const target = hash === "#top" ? 0 : override ?? document.querySelector<HTMLElement>(hash);
  if (target === null) return;
  if (lenis) {
    const settle = typeof target === "number" ? undefined : () => settleOn(target, lenis);
    lenis.scrollTo(
      target,
      immediate
        ? { immediate: true, force: true, onComplete: settle }
        : { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), onComplete: settle },
    );
  } else if (typeof target === "number") {
    window.scrollTo({ top: target });
  } else {
    target.scrollIntoView();
    settleOn(target, null);
  }
  const el = document.querySelector<HTMLElement>(hash);
  if (el && typeof target === "number" && hash !== "#top") {
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
  if (typeof target !== "number") {
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
  history.replaceState(null, "", hash === "#top" ? location.pathname : hash);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const instance = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    const tick = (time: number) => instance.raf(time * 1000);
    instance.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    current = instance;

    // A deep link (/#coaches) is resolved by the browser before hydration, i.e. before the
    // pinned entrance adds its scroll length, so it lands short. Jump again once it exists.
    let raf = 0;
    const hash = window.location.hash;
    if (hash.length > 1 && hash !== "#top") {
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          try {
            if (document.querySelector(hash)) scrollToHash(hash, instance, true);
          } catch {
            /* not a valid selector: ignore */
          }
        });
      });
    }

    return () => {
      cancelAnimationFrame(raf);
      gsap.ticker.remove(tick);
      instance.destroy();
      if (current === instance) current = null;
    };
  }, []);

  // Route every in-page anchor click through the smooth scroller.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href")!;
      if (hash.length < 2) return;
      e.preventDefault();
      scrollToHash(hash, current);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return children;
}
