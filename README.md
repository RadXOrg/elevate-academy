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
| Pinned entrance and the four disciplines (desktop) | `src/components/arena/Arena.tsx` |
| Disciplines as normal-scroll chapters (mobile, tablet, reduced motion) | `src/components/arena/DisciplinesList.tsx` |
| Door geometry, masks, 3D leaves | "ELEVATE · Enter the Arena" block in `src/app/globals.css` |
| Schedule, levels, coaches, journal, final call, footer | `src/components/elevate/*` |
| All business content (contact, timetable, coaches, articles, belts) | `src/content/elevate.ts` |

The doors are a hybrid 2.5D effect. The exterior photograph has its doorway cut out with a CSS mask, and two CSS 3D planes, textured with their own slice of the same photograph, swing on hinges at the outer jambs. The interior photograph sits on a separate far layer. The camera push scales the near facade much faster than the room, which gives the parallax of walking through. No WebGL, video or frame sequence is needed.

Desktop (1024px and wider): one pin of about 10 screen heights, scrubbed, with no snapping. Below 1024px: a short entrance pin of about 3.2 screen heights, then normal scrolling. With `prefers-reduced-motion: reduce` nothing is pinned or animated; the entrance is a still frame with an "Enter" link.

If you replace the exterior photo, re-measure the doorway and update `--door-l`, `--door-t`, `--door-w`, `--door-h` and the mask position in `globals.css`.

## Content sources

Everything business-related comes from elevateacademytirana.com (December 2026): disciplines, the daily timetable, opening hours, phones, email, address, Instagram, head coach Luis Lusha, the two articles and the 26 September 2026 event.

## Still to replace before launch

| Item | Status |
| --- | --- |
| Exterior, interior, boxing, kickboxing photos | AI-generated art direction, exported only as 596px previews and upscaled. Export the full-size originals from the Canva design, or replace them with real photos of the academy, then run `scripts/grade-elevate.py` |
| Taekwondo photo | Interim image (belt tie). Replace with a Taekwondo dobok photo |
| Personal training photo | Interim image (hands guiding a fist). Replace with a coach session photo |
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
