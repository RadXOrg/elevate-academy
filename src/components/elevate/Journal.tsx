import { ArrowUpRight } from "lucide-react";
import { journal } from "@/content/elevate";

/** Events & articles — real items from the client site, linking to the originals (in Albanian). */
export function Journal() {
  const [lead, ...rest] = journal;
  return (
    <section id="journal" aria-labelledby="journal-title" className="cv-auto relative bg-ink text-paper">
      <div className="mx-auto max-w-[1840px] px-5 py-24 md:px-10 md:py-36">
        <p className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/60">
          <span className="text-blood">06</span>
          <span className="h-px w-10 bg-paper/30" />
          Events &amp; articles
        </p>
        <h2 id="journal-title" className="max-w-[16ch] font-display text-[min(8.8vw,clamp(2.2rem,5.4vw,5.5rem))] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
          Life at the academy<span className="text-blood">.</span>
        </h2>

        <div className="mt-16 grid gap-6 lg:grid-cols-12">
          {/* Lead: the event */}
          <a
            href={lead.href}
            target="_blank"
            rel="noreferrer"
            className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden border border-white/10 p-7 md:p-10 lg:col-span-7"
          >
            <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-blood transition-transform duration-700 ease-[var(--ease-dojo)] group-hover:scale-y-100" />
            {/* a ring drawn in rope lines */}
            <svg aria-hidden viewBox="0 0 400 200" className="absolute -right-10 top-10 w-[70%] text-paper/[0.07] transition-colors duration-700 group-hover:text-ink/20">
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M20 ${60 + i * 34} L380 ${60 + i * 34}`} stroke="currentColor" strokeWidth="3" />
              ))}
              <path d="M30 30v160M370 30v160" stroke="currentColor" strokeWidth="10" />
            </svg>
            <div className="relative flex items-center justify-between">
              <span className="bg-paper px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink">{lead.kind}</span>
              <ArrowUpRight aria-hidden size={22} className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </div>
            <div className="relative">
              <p className="text-[12px] uppercase tracking-[0.28em] text-paper/70 group-hover:text-paper">{lead.date}</p>
              <h3 className="mt-3 max-w-[18ch] font-display text-[min(6.4vw,clamp(1.9rem,3.6vw,3.6rem))] font-extrabold uppercase leading-[0.92] tracking-[-0.03em]">
                {lead.title}
              </h3>
              <p className="mt-4 max-w-[32rem] text-[15px] leading-relaxed text-paper/75 group-hover:text-paper">{lead.text}</p>
            </div>
          </a>

          <div className="grid gap-6 lg:col-span-5">
            {rest.map((a) => (
              <a
                key={a.href}
                href={a.href}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between gap-8 border border-white/10 p-7 transition-colors duration-500 hover:border-paper/40 md:p-8"
              >
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-paper/60">
                  <span>
                    {a.kind} · {a.date}
                  </span>
                  <span>{a.readTime}</span>
                </div>
                <div>
                  <h3 className="font-display text-[clamp(1.25rem,1.9vw,1.75rem)] font-bold uppercase leading-[1.05] tracking-[-0.01em]">{a.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-paper/65">{a.text}</p>
                  <p className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-paper">
                    <span className="u-link">Read the article</span>
                    <span className="text-paper/50">(in Albanian)</span>
                    <ArrowUpRight aria-hidden size={13} />
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
