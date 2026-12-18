import { useId, type CSSProperties } from "react";

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Tail geometry: [top-left, top-right, bottom-right, bottom-left]
const TAIL_L: Pt[] = [[770, 158], [818, 158], [748, 322], [700, 310]];
const TAIL_R: Pt[] = [[786, 158], [834, 158], [906, 314], [859, 326]];
/** Tail outline with gently bowed long edges, like soft cotton hanging. */
const tailPath = (t: Pt[], bow: number) =>
  `M${t[0]}L${t[1]}Q${(t[1][0] + t[2][0]) / 2 + bow} ${(t[1][1] + t[2][1]) / 2} ${t[2]}L${t[3]}Q${(t[3][0] + t[0][0]) / 2 + bow} ${(t[3][1] + t[0][1]) / 2} ${t[0]}Z`;
const TAILS = [
  { t: TAIL_L, bow: 6 },
  { t: TAIL_R, bow: -6 },
];

const KNOT_BODY = "M746 100C772 90 828 90 854 100C860 130 861 160 858 188C830 199 770 199 742 188C739 160 740 130 746 100Z";
const KNOT_WRAP = "M741 146C782 136 820 116 857 99L859 136C822 150 784 172 742 186Z";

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
        </g>
      ))}

      {/* Band */}
      <rect x="-20" y="110" width="1640" height="66" fill="var(--belt)" {...edge} />
      <rect x="-20" y="110" width="1640" height="66" fill={`url(#${u("band")})`} />
      {[121, 131.5, 143, 154.5, 165].map((y) => (
        <path key={y} d={`M-20 ${y}H1620`} {...stitch} />
      ))}
      {/* Embroidered tab: the one red detail */}
      <rect x="1080" y="117" width="26" height="52" fill="#E63946" />
      <path d="M1084 124h18M1084 162h18" stroke="rgba(255,255,255,.5)" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="1080" y="117" width="26" height="52" fill={`url(#${u("band")})`} opacity=".8" />

      {/* Knot */}
      <g data-belt-knot>
        <path d={KNOT_BODY} fill="var(--belt)" {...edge} />
        <path d={KNOT_BODY} fill={`url(#${u("knot")})`} />
        {/* soft shadow cast by the wrap */}
        <path d="M742 186C784 172 822 150 859 136L859 150C822 164 786 184 744 196Z" fill="#000" opacity=".28" />
        <path d={KNOT_WRAP} fill="var(--belt)" {...edge} />
        <path d={KNOT_WRAP} fill={`url(#${u("band")})`} />
        <path d="M744 155C784 145 820 126 857 109M744 176C786 162 822 141 858 125" {...stitch} />
        <path d="M748 102C752 132 752 160 748 186M852 102C856 132 856 160 852 186" stroke="rgba(0,0,0,.18)" strokeWidth="1.5" fill="none" />
      </g>

      {/* Fabric texture + edge falloff, clipped to the belt */}
      <g clipPath={`url(#${u("clip")})`} style={{ mixBlendMode: "overlay" }}>
        <rect x="-20" y="80" width="1640" height="260" filter={`url(#${u("noise")})`} opacity=".55" />
      </g>
      <rect x="-20" y="110" width="1640" height="66" fill={`url(#${u("fade")})`} />
    </svg>
  );
}
