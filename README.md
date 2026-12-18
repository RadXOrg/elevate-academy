# KAIRO DOJO — Homepage

A cinematic homepage for a karate academy, built with Next.js (App Router), TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger and Lenis.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where to edit

| What | File |
| --- | --- |
| Programs, age ranges, belt order, instructors, contact details, image paths | `src/content/site.ts` |
| Logo mark (SVG) | `src/components/Logo.tsx`, favicon `src/app/icon.svg` |
| Colours, type scale, buttons | `src/app/globals.css` |
| Sections | `src/components/sections/*` |

Anything in `[square brackets]` is a placeholder. Replace it with real, verified information before launch.

## Photography

The images in `public/images` are **AI-generated placeholders**. Replace them with real, consented photography of the dojo before launch. Keep the same filenames, or update the paths in `src/content/site.ts`.

Every photo carries one shared monochrome grade: shadows sit on the brand ink, highlights on the brand paper, with the same contrast curve and film grain. The grade is baked into the JPEGs, so the page applies no CSS filters to images. To give new photos the same look, list them in `JOBS` at the top of `scripts/grade-photos.py` and run:

```bash
python scripts/grade-photos.py . path/to/original-photos
```

It needs Python with Pillow and NumPy, and writes progressive JPEGs to `public/images`.

Replacement priority, from most to least visibly artificial:

1. `adult.jpg` (Adult Karate panel). The sparring pair still reads as illustrated at full-screen size.
2. `group-bow.jpg` and `fist.jpg` (gallery).
3. `junior.jpg` (Junior Warriors panel).
4. `mentor.jpg`, a hands-only stand-in for the second instructor's portrait.
5. `little.jpg` (Little Ninjas). The child is shown from behind on purpose. Swap in a real class photo once you have parental consent.

`hero.jpg`, `sensei-1.jpg`, `dojo.jpg` and `philosophy.jpg` hold up well. Each program can set `imagePosition` (a CSS `object-position` value) to control the crop.

## Motion and accessibility

- All animation sits behind `prefers-reduced-motion: no-preference`. Visitors who ask for reduced motion get static content, no smooth scrolling, and a static belt grid in place of the pinned sequence.
- The Belt Journey (`src/components/sections/BeltJourney.tsx`) is one pinned, scrubbed sequence. A single SVG belt (`src/components/Belt.tsx`) changes colour through the `belts` list in `site.ts`, so adding, removing or reordering belts updates the sequence, the progress bar and the static fallback.
- Smooth scrolling (Lenis) is driven by GSAP's ticker, so ScrollTrigger stays in sync with it. Every animation is scoped with `useGSAP` and `gsap.matchMedia`, which revert it on unmount.
