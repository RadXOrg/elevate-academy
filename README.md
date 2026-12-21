# ELEVATE ACADEMY — Enter the Arena

A cinematic homepage for Elevate Academy, a combat sports academy in Tirana. Built with Next.js (App Router), TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger and Lenis.

Branch `elevate-academy`. The previous KAIRO DOJO site is preserved on branch `kairo-dojo-v3` (tags `v3`, `v3.1`); its section components are still in `src/components/sections` and `src/content/site.ts`, but the homepage no longer uses them.

## Run it

```bash
npm install
npm run dev -- -p 3417   # http://localhost:3417
npm run build && npm start
```

## How the experience works

| Layer | Where |
| --- | --- |
| Pinned entrance, the four disciplines and the final reveal (every size, with motion) | `src/components/arena/Arena.tsx` |
| Disciplines as normal-scroll chapters (reduced motion, no JavaScript) | `src/components/arena/DisciplinesList.tsx` |
| Door geometry, masks, 3D leaves | "ELEVATE · Enter the Arena" block in `src/app/globals.css` |
| Schedule, levels, coaches, journal, final call, footer | `src/components/elevate/*` |
| All business content (contact, timetable, coaches, articles, belts) | `src/content/elevate.ts` |

The doors are a hybrid 2.5D effect. The exterior photograph has its doorway cut out with a CSS mask, and two CSS 3D planes, textured with their own slice of the same photograph, swing on hinges at the outer jambs. The interior photograph sits on a separate far layer. The camera push scales the near facade much faster than the room, which gives the parallax of walking through. No WebGL, video or frame sequence is needed.

V1.3 keeps the camera moving through one gym after the doors: into the ring (Boxing), a lateral truck along the wall with a foreground column passing the lens (Kickboxing, then Taekwondo), a push through a doorway into a smaller room (Personal Training), and a pull back to the whole room ("FOUR PATHS. ONE ACADEMY."), after which the pin releases. Every size shares one timeline and one set of beats (`STAGE_AT` in `Arena.tsx`).

Desktop (1024px and wider): one pin of 10 screen heights, scrubbed, with no snapping; the camera travels a full frame between stations. Below 1024px: a pin of 8 screen heights on the same beats, with a quarter of the lateral travel and cross-fades, so subjects stay in the narrow frame. With `prefers-reduced-motion: reduce` nothing is pinned or animated; the entrance is a still frame with an "Enter" link and the disciplines follow as a list.

If you replace the exterior photo, re-measure the doorway and update `--door-l`, `--door-t`, `--door-w`, `--door-h` and the mask position in `globals.css`.

## Content sources

Everything business-related comes from elevateacademytirana.com (December 2026): disciplines, the daily timetable, opening hours, phones, email, address, Instagram, head coach Luis Lusha, the two articles and the 26 September 2026 event.

## Still to replace before launch

| Item | Status |
| --- | --- |
| Exterior, interior, boxing, kickboxing photos | AI-generated art direction (not the academy's real premises, athletes or coaches), now from the full 1920×1080 Canva exports. Replace with real photos of the academy when available, then run `scripts/grade-elevate.py`. If the exterior framing changes, re-measure the doorway and update `--door-*` in `globals.css` |
| Taekwondo photo | AI-generated (V1.1): a WT-style dobok side kick, 1760×2336 source graded to 1200px. Not an Elevate student; replace with a real academy photo when available |
| Personal training photo | Still interim (hands guiding a fist). The brief asks for a coach guiding an athlete one-to-one; generation credits ran out during V1.1, so this is the next image to replace |
| Coach portraits | None yet ("Photo coming soon" plates) |
| Taekwondo coach | Placeholder card; the client site lists no Taekwondo coach |
| Taekwondo belt order | Placeholder (a common WT coloured-belt order); confirm the academy's grading sequence. Set `beltsArePlaceholder` to `false` once confirmed |
| Logo | Interim wordmark in `src/components/elevate/ElevateLogo.tsx` and `src/app/icon.svg`. Replace with the client's logo |

## Grading photos

```bash
python scripts/grade-elevate.py public/images/elevate <source.png> <name> [width] [contrast] [exposure] [red_keep]
```

This produces a monochrome duotone grade. With `red_keep` above 0, glove and wrap reds are kept and pulled toward the brand red. It needs Python with Pillow and NumPy.

## Motion and accessibility

- All animation sits behind `prefers-reduced-motion: no-preference`, using `gsap.matchMedia` and `useGSAP` so it reverts on unmount.
- The fixed "Skip intro" button jumps past the pin to the schedule. A "Skip to schedule" link is the first focusable element.
- Lenis smooth scrolling runs on GSAP's ticker, so ScrollTrigger stays in sync with it.

## Performance (V1.2)

Startup work was traced on a 4× throttled CPU and cut where the trace showed it. Keep these rules when editing:

- **Pinning and scrubbing are two ScrollTriggers** (`Arena.tsx`). A trigger that both pins and drives a timeline renders the whole timeline to its end and back on every refresh, which cost about 1 s of startup work on a throttled phone and about 3 s on desktop. The pin trigger is created first. The scrub trigger reuses its `start`/`end` and has no `invalidateOnRefresh`, because no tween value depends on the viewport. The scrubbed timeline is built one task after hydration. Only the intro and the pin run inside it.
- **Below-the-fold reveals are lazy** (`MotionSection.tsx`). Each discipline chapter and each levels block creates its tweens and triggers when it comes within one viewport of the screen. Creating them all at load forced a fresh layout per tween: two tasks of about 1.2 s each.
- **The mobile menu timeline is built on first open** (`Nav.tsx`), not at load.
- **Lenis is not React state** (`SmoothScroll.tsx`). Read it with `getLenis()` when an event fires. Publishing it through state re-rendered the Arena and the Nav after hydration.
- **The Levels belts are static SVG strings.** `beltMarkup()` in `Belt.tsx` is inserted with `dangerouslySetInnerHTML`, so React neither builds nor hydrates their ~450 nodes. If you change the `<Belt>` drawing, change `beltMarkup()` to match.
- **The KAIRO DOJO sections are excluded from Tailwind** (`@source not` in `globals.css`), which keeps their classes out of the stylesheet (75 KB down to 55 KB raw).

## Browser testing (V1.1)

Tested on the production build at 320, 390, 768 and 1440 px, plus reduced motion, with Playwright 1.65.1:

| Engine | Result |
|---|---|
| Chromium (Chrome 159, Edge 159, Playwright Chromium) | Full sequence, 3D doors, all transitions, Skip Intro, mobile menu, deep links |
| Firefox 159 | Same as Chromium, including the 3D door perspective |
| WebKit 27.2 (Playwright, Windows) | Everything works except the door depth: this Windows build of WebKit does not render CSS `perspective` at all (a one-element test square stays flat too), so the leaves look like they squeeze instead of swing |

Real Safari on macOS and iOS uses Apple's compositor, which supports 3D perspective, but it was not available for testing here. Check the door sequence on an iPhone and a Mac before launch.
# elevate-academy
