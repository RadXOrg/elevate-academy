/**
 * Interim ELEVATE ACADEMY wordmark (set in Syne). The academy has its own logo on
 * elevateacademytirana.com; drop it in here to replace this one.
 * The mark: three rising strokes, the last one red, a step up each time.
 */
export function ElevateMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden focusable="false">
      <rect x="5" y="24" width="7" height="11" fill="currentColor" />
      <rect x="16.5" y="15" width="7" height="20" fill="currentColor" />
      <rect x="28" y="5" width="7" height="30" fill="#E63946" />
    </svg>
  );
}

export function ElevateLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <ElevateMark className="h-8 w-8 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-extrabold tracking-[0.14em]">ELEVATE</span>
        <span className="mt-1 text-[9px] font-medium tracking-[0.5em] text-current/60">ACADEMY</span>
      </span>
    </span>
  );
}
