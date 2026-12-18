type MarkProps = { className?: string; title?: string };

/**
 * The KAIRO mark: a brush-stroke Ensō left open at the top, where a red sun
 * sits in the gap. Inside, a single horizontal stroke with two falling tails
 * reads as a tied obi: the belt every student earns.
 */
export const ENSO_PATH =
  "M68.78 14.68A40 40 0 1 1 31.22 14.68Q36.33 16.16 32.26 24.46A32 32 0 1 0 70.23 20.73Q65.64 16.47 68.78 14.68Z";

export function LogoMark({ className, title }: MarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={ENSO_PATH} fill="currentColor" />
      <rect x="30" y="55" width="40" height="3.6" rx="1" fill="currentColor" />
      <path d="M48.6 58.2 43.2 71.5h2.9l4.6-11.4Z M51.4 58.2l4.6 13.6h2.9l-5.3-13.6Z" fill="currentColor" />
      <circle cx="50" cy="13.6" r="4.6" fill="#E63946" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark className="h-9 w-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-extrabold tracking-[0.16em]">KAIRO</span>
        <span className="mt-1 text-[9px] font-medium tracking-[0.62em] text-current/60">DOJO</span>
      </span>
    </span>
  );
}
