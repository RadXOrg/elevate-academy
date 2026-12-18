import { coaches } from "@/content/elevate";

/**
 * Coaches, from the client site. No coach photography exists yet (the client site
 * shows "Photo coming soon"), so each card carries an editorial monogram plate
 * that a portrait can replace one-for-one.
 */
export function Coaches() {
  return (
    <section id="coaches" aria-labelledby="coaches-title" className="cv-auto relative bg-paper text-ink">
      <div className="mx-auto max-w-[1840px] px-5 py-24 md:px-10 md:py-36">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-ink/60">
              <span className="text-blood-deep">05</span>
              <span className="h-px w-10 bg-ink/25" />
              Meet the coaches
            </p>
            <h2 id="coaches-title" className="max-w-[16ch] font-display text-[min(8.8vw,clamp(2.2rem,5.4vw,5.5rem))] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
              They know the sport from the inside<span className="text-blood">.</span>
            </h2>
          </div>
        </div>

        <ul className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {coaches.map((c) => {
            const initials = c.placeholder ? "TKD" : c.name.split(" ").map((p) => p[0]).join("");
            return (
              <li key={c.name} className="group grid min-w-0 grid-cols-1 overflow-hidden bg-ink text-paper sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-cols-1">
                <div className="relative aspect-[4/5] overflow-hidden bg-ink-2 sm:aspect-auto sm:min-h-[420px] lg:aspect-[16/9] lg:min-h-0" role="img" aria-label={`${c.name}: portrait to be added`}>
                  <div
                    aria-hidden
                    className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-dojo)] group-hover:scale-[1.04]"
                    style={{ background: "radial-gradient(80% 60% at 30% 20%, rgba(255,255,255,.08), transparent 60%), linear-gradient(160deg, #1b1b1f, #0b0b0d 70%)" }}
                  />
                  <span aria-hidden className="absolute -bottom-[0.12em] left-4 font-display text-[clamp(6rem,14vw,11rem)] font-extrabold leading-none tracking-[-0.06em] text-paper/[0.07]">
                    {initials}
                  </span>
                  <span className="absolute left-5 top-5 bg-paper/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.24em] text-paper/70 backdrop-blur">
                    Photo coming soon
                  </span>
                </div>
                <div className="flex flex-col p-7 md:p-10">
                  <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-blood">{c.role}</p>
                  <h3 className="mt-3 break-words [overflow-wrap:anywhere] font-display text-[clamp(1.6rem,2.3vw,2.5rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em]">
                    {c.name}
                  </h3>
                  <p className={`mt-2 text-sm ${c.placeholder ? "text-paper/50 italic" : "text-paper/70"}`}>{c.experience}</p>
                  <p className={`mt-6 text-[15px] leading-relaxed ${c.placeholder ? "text-paper/55" : "text-paper/80"}`}>{c.bio}</p>
                  <div className="mt-auto pt-8">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-paper/55">Specialisations</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {c.specialisations.map((s) => (
                        <li key={s} className="border border-paper/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em]">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
