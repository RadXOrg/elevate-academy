import { useId, type CSSProperties } from "react";

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Tail geometry: [top-left, top-right, bottom-right, bottom-left]
const TAIL_L: Pt[] = [[770, 158], [818, 158], [748, 322], [700, 310]];
const TAIL_R: Pt[] = [[786, 158], [834, 158], [906, 314], [859, 326]];
/** Tail outline with gently bowed long edges, like soft cotton hanging. */
const tailPath = (t: Pt[], bow: number) =>
  `M${t[0]}L${t[1]}Q${(t[1][0] + t[2][0]) / 2 + bow} ${(t[1][1] + t[2][1]) / 2} ${t[2]}` +
  // the cut end sags a little under its own weight
  `Q${(t[2][0] + t[3][0]) / 2} ${(t[2][1] + t[3][1]) / 2 + 5} ${t[3]}` +
  `Q${(t[3][0] + t[0][0]) / 2 + bow} ${(t[3][1] + t[0][1]) / 2} ${t[0]}Z`;
const TAILS = [
  { t: TAIL_L, bow: 6 },
  { t: TAIL_R, bow: -6 },
];

const KNOT_BODY = "M745 101C771 88 829 88 855 101C862 129 863 162 859 189C831 201 769 201 741 189C737 162 738 129 745 101Z";
/** The over-strand: fuller in the middle, pinched where it turns round the sides. */
const KNOT_WRAP = "M740 148C776 142 818 118 857 99L860 132C826 156 786 178 741 187Z";

/** Centre fold line of a tail, slightly off-centre like pressed cotton. */
function tailFold(t: Pt[]) {
  const a = lerp(t[0], t[1], 0.46);
  const b = lerp(t[3], t[2], 0.54);
  return `M${a[0]} ${a[1] + 10}L${b[0]} ${b[1] - 6}`;
}
/** Stitched hem across the end of a tail. */
function tailHem(t: Pt[]) {
  const a = lerp(t[3], t[0], 0.08);
  const b = lerp(t[2], t[1], 0.08);
  return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
}

/** Stitch rows running down a tail, parallel to its long edges. */
function tailStitches(t: Pt[]) {
  return [0.22, 0.5, 0.78].map((k) => {
    const a = lerp(t[0], t[1], k);
    const b = lerp(t[3], t[2], k);
    return `M${a[0]} ${a[1] + 14}L${b[0]} ${b[1] - 4}`;
  });
}

/**
 * A tied karate belt drawn in SVG. Every coloured surface reads `var(--belt)`,
 * so the whole belt recolours from one CSS custom property (GSAP tweens it).
 * Shading, stitching and a fabric-noise layer sit on top in neutral tones,
 * which keeps it believable from white through to black.
 */
export function Belt({ color, className, style }: { color?: string; className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const u = (n: string) => `${n}-${id}`;
  const stitch = { stroke: "rgba(0,0,0,.28)", strokeWidth: 1.1, strokeDasharray: "3.5 3", fill: "none" } as const;
  const edge = { stroke: "rgba(255,255,255,.16)", strokeWidth: 1 } as const;

  return (
    <svg
      viewBox="0 0 1600 350"
      className={className}
      style={color ? { ["--belt" as string]: color, ...style } : style}
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id={u("band")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".26" />
          <stop offset=".28" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".72" stopColor="#000" stopOpacity=".1" />
          <stop offset="1" stopColor="#000" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id={u("tail")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".45" />
          <stop offset=".22" stopColor="#000" stopOpacity=".06" />
          <stop offset=".8" stopColor="#fff" stopOpacity=".05" />
          <stop offset="1" stopColor="#000" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id={u("knot")} cx=".32" cy=".25" r=".9">
          <stop offset="0" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".38" />
        </radialGradient>
        {/* Ambient occlusion where the band disappears into the knot */}
        <radialGradient id={u("ao")} cx="800" cy="143" r="120" gradientUnits="userSpaceOnUse">
          <stop offset=".45" stopColor="#000" stopOpacity=".32" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={u("fade")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".55" />
          <stop offset=".18" stopColor="#000" stopOpacity="0" />
          <stop offset=".82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
        <filter id={u("noise")} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0" />
        </filter>
        <filter id={u("shadow")} x="-10%" y="-200%" width="120%" height="500%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <g id={u("shapes")}>
          <rect x="-20" y="110" width="1640" height="66" />
          {TAILS.map(({ t, bow }, i) => (
            <path key={i} d={tailPath(t, bow)} />
          ))}
          <path d={KNOT_BODY} />
        </g>
        <clipPath id={u("clip")}>
          <use href={`#${u("shapes")}`} />
        </clipPath>
      </defs>

      {/* Contact shadow */}
      <ellipse cx="800" cy="200" rx="760" ry="16" fill="#000" opacity=".55" filter={`url(#${u("shadow")})`} />
      <ellipse cx="806" cy="330" rx="120" ry="10" fill="#000" opacity=".5" filter={`url(#${u("shadow")})`} />

      {/* Tails */}
      {TAILS.map(({ t, bow }, i) => (
        <g key={i} data-belt-tail={i === 0 ? "l" : "r"}>
          <path d={tailPath(t, bow)} fill="var(--belt)" {...edge} />
          <path d={tailPath(t, bow)} fill={`url(#${u("tail")})`} />
          {tailStitches(t).map((d) => (
            <path key={d} d={d} {...stitch} />
          ))}
          <path d={tailHem(t)} {...stitch} />
          {/* pressed centre fold: a lit ridge with its shadow beside it */}
          <path d={tailFold(t)} stroke="rgba(255,255,255,.07)" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d={tailFold(t)} stroke="rgba(0,0,0,.12)" strokeWidth="2.5" fill="none" transform={`translate(${i ? 3 : -3} 0)`} />
        </g>
      ))}

      {/* Band */}
      <rect x="-20" y="110" width="1640" height="66" fill="var(--belt)" {...edge} />
      <rect x="-20" y="110" width="1640" height="66" fill={`url(#${u("band")})`} />
      {[121, 131.5, 143, 154.5, 165].map((y) => (
        <path key={y} d={`M-20 ${y}H1620`} {...stitch} />
      ))}
      {/* rounded edges: lit top, shadowed underside */}
      <path d="M-20 110.8H1620" stroke="rgba(255,255,255,.22)" strokeWidth="1.2" />
      <path d="M-20 175.2H1620" stroke="rgba(0,0,0,.4)" strokeWidth="1.6" />
      <rect x="660" y="110" width="280" height="66" fill={`url(#${u("ao")})`} />
      {/* Embroidered tab: the one red detail */}
      <rect x="1080" y="117" width="26" height="52" fill="#E63946" />
      <path d="M1084 124h18M1084 162h18" stroke="rgba(255,255,255,.5)" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="1080" y="117" width="26" height="52" fill={`url(#${u("band")})`} opacity=".8" />

      {/* Knot */}
      <g data-belt-knot>
        <path d={KNOT_BODY} fill="var(--belt)" {...edge} />
        <path d={KNOT_BODY} fill={`url(#${u("knot")})`} />
        {/* soft shadow cast by the wrap */}
        <path d="M741 187C786 178 826 156 860 132L860 147C826 170 788 190 743 197Z" fill="#000" opacity=".28" />
        <path d={KNOT_WRAP} fill="var(--belt)" {...edge} />
        <path d={KNOT_WRAP} fill={`url(#${u("band")})`} />
        <path d="M741 149C776 143 818 119 856 101" stroke="rgba(255,255,255,.28)" strokeWidth="1.2" fill="none" />
        <path d="M744 158C780 150 818 129 857 110M744 177C784 166 822 145 859 123" {...stitch} />
        <path d="M748 103C752 132 752 161 748 187M852 103C856 132 856 161 852 187" stroke="rgba(0,0,0,.18)" strokeWidth="1.5" fill="none" />
        {/* fabric bunching where the knot is pulled tight */}
        <path
          d="M760 96C770 104 779 106 791 104M812 104C825 107 836 104 846 97M757 195C771 188 785 187 798 190M806 191C820 188 834 189 847 195"
          stroke="rgba(0,0,0,.24)"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
      </g>

      {/* Fabric texture + edge falloff, clipped to the belt */}
      <g clipPath={`url(#${u("clip")})`} style={{ mixBlendMode: "overlay" }}>
        <rect x="-20" y="80" width="1640" height="260" filter={`url(#${u("noise")})`} opacity=".55" />
      </g>
      <rect x="-20" y="110" width="1640" height="66" fill={`url(#${u("fade")})`} />
    </svg>
  );
}

/**
 * The same belt as <Belt/>, as an SVG string, for static use (the Levels section).
 * Rendered through dangerouslySetInnerHTML it reaches the page as markup that React neither
 * builds into elements nor hydrates node by node: six belts were ~450 of the homepage's
 * ~1,230 elements and ~30 KB of its RSC payload. Keep the two drawings in step.
 */
export function beltMarkup({ id, color, className }: { id: string; color: string; className?: string }) {
  const u = (n: string) => `${n}-${id}`;
  const stitch = `stroke="rgba(0,0,0,.28)" stroke-width="1.1" stroke-dasharray="3.5 3" fill="none"`;
  const edge = `stroke="rgba(255,255,255,.16)" stroke-width="1"`;
  const stops = (s: [string, string, string][]) =>
    s.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"></stop>`).join("");

  const tails = TAILS.map(
    ({ t, bow }, i) =>
      `<g data-belt-tail="${i === 0 ? "l" : "r"}">` +
      `<path d="${tailPath(t, bow)}" fill="var(--belt)" ${edge}></path>` +
      `<path d="${tailPath(t, bow)}" fill="url(#${u("tail")})"></path>` +
      tailStitches(t).map((d) => `<path d="${d}" ${stitch}></path>`).join("") +
      `<path d="${tailHem(t)}" ${stitch}></path>` +
      `<path d="${tailFold(t)}" stroke="rgba(255,255,255,.07)" stroke-width="4" fill="none" stroke-linecap="round"></path>` +
      `<path d="${tailFold(t)}" stroke="rgba(0,0,0,.12)" stroke-width="2.5" fill="none" transform="translate(${i ? 3 : -3} 0)"></path>` +
      `</g>`,
  ).join("");

  return (
    `<svg viewBox="0 0 1600 350"${className ? ` class="${className}"` : ""} style="--belt:${color}" aria-hidden="true" focusable="false">` +
    `<defs>` +
    `<linearGradient id="${u("band")}" x1="0" y1="0" x2="0" y2="1">${stops([["0", "#fff", ".26"], [".28", "#fff", ".05"], [".72", "#000", ".1"], ["1", "#000", ".42"]])}</linearGradient>` +
    `<linearGradient id="${u("tail")}" x1="0" y1="0" x2="0" y2="1">${stops([["0", "#000", ".45"], [".22", "#000", ".06"], [".8", "#fff", ".05"], ["1", "#000", ".2"]])}</linearGradient>` +
    `<radialGradient id="${u("knot")}" cx=".32" cy=".25" r=".9">${stops([["0", "#fff", ".3"], [".5", "#fff", "0"], ["1", "#000", ".38"]])}</radialGradient>` +
    `<radialGradient id="${u("ao")}" cx="800" cy="143" r="120" gradientUnits="userSpaceOnUse">${stops([[".45", "#000", ".32"], ["1", "#000", "0"]])}</radialGradient>` +
    `<linearGradient id="${u("fade")}" x1="0" y1="0" x2="1" y2="0">${stops([["0", "#000", ".55"], [".18", "#000", "0"], [".82", "#000", "0"], ["1", "#000", ".55"]])}</linearGradient>` +
    `<filter id="${u("noise")}" x="0" y="0" width="100%" height="100%">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves="3" seed="7"></feTurbulence>` +
    `<feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0"></feColorMatrix>` +
    `</filter>` +
    `<filter id="${u("shadow")}" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="12"></feGaussianBlur></filter>` +
    `<g id="${u("shapes")}"><rect x="-20" y="110" width="1640" height="66"></rect>` +
    TAILS.map(({ t, bow }) => `<path d="${tailPath(t, bow)}"></path>`).join("") +
    `<path d="${KNOT_BODY}"></path></g>` +
    `<clipPath id="${u("clip")}"><use href="#${u("shapes")}"></use></clipPath>` +
    `</defs>` +
    `<ellipse cx="800" cy="200" rx="760" ry="16" fill="#000" opacity=".55" filter="url(#${u("shadow")})"></ellipse>` +
    `<ellipse cx="806" cy="330" rx="120" ry="10" fill="#000" opacity=".5" filter="url(#${u("shadow")})"></ellipse>` +
    tails +
    `<rect x="-20" y="110" width="1640" height="66" fill="var(--belt)" ${edge}></rect>` +
    `<rect x="-20" y="110" width="1640" height="66" fill="url(#${u("band")})"></rect>` +
    [121, 131.5, 143, 154.5, 165].map((y) => `<path d="M-20 ${y}H1620" ${stitch}></path>`).join("") +
    `<path d="M-20 110.8H1620" stroke="rgba(255,255,255,.22)" stroke-width="1.2"></path>` +
    `<path d="M-20 175.2H1620" stroke="rgba(0,0,0,.4)" stroke-width="1.6"></path>` +
    `<rect x="660" y="110" width="280" height="66" fill="url(#${u("ao")})"></rect>` +
    `<rect x="1080" y="117" width="26" height="52" fill="#E63946"></rect>` +
    `<path d="M1084 124h18M1084 162h18" stroke="rgba(255,255,255,.5)" stroke-width="1" stroke-dasharray="2 2"></path>` +
    `<rect x="1080" y="117" width="26" height="52" fill="url(#${u("band")})" opacity=".8"></rect>` +
    `<g data-belt-knot>` +
    `<path d="${KNOT_BODY}" fill="var(--belt)" ${edge}></path>` +
    `<path d="${KNOT_BODY}" fill="url(#${u("knot")})"></path>` +
    `<path d="M741 187C786 178 826 156 860 132L860 147C826 170 788 190 743 197Z" fill="#000" opacity=".28"></path>` +
    `<path d="${KNOT_WRAP}" fill="var(--belt)" ${edge}></path>` +
    `<path d="${KNOT_WRAP}" fill="url(#${u("band")})"></path>` +
    `<path d="M741 149C776 143 818 119 856 101" stroke="rgba(255,255,255,.28)" stroke-width="1.2" fill="none"></path>` +
    `<path d="M744 158C780 150 818 129 857 110M744 177C784 166 822 145 859 123" ${stitch}></path>` +
    `<path d="M748 103C752 132 752 161 748 187M852 103C856 132 856 161 852 187" stroke="rgba(0,0,0,.18)" stroke-width="1.5" fill="none"></path>` +
    `<path d="M760 96C770 104 779 106 791 104M812 104C825 107 836 104 846 97M757 195C771 188 785 187 798 190M806 191C820 188 834 189 847 195" stroke="rgba(0,0,0,.24)" stroke-width="1.4" fill="none" stroke-linecap="round"></path>` +
    `</g>` +
    `<g clip-path="url(#${u("clip")})" style="mix-blend-mode:overlay">` +
    `<rect x="-20" y="80" width="1640" height="260" filter="url(#${u("noise")})" opacity=".55"></rect>` +
    `</g>` +
    `<rect x="-20" y="110" width="1640" height="66" fill="url(#${u("fade")})"></rect>` +
    `</svg>`
  );
}
