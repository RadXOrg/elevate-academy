import { ArrowUp } from "lucide-react";
import { Logo } from "../Logo";
import { brand, contact, nav, programs, formatAges } from "@/content/site";

export function Footer() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative border-t border-white/10 bg-ink text-paper">
      <div className="mx-auto max-w-[1840px] px-5 pb-10 pt-20 md:px-10 md:pt-28 xl:px-24">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo />
            <h2 id="contact-title" className="mt-10 max-w-md font-display text-3xl font-bold uppercase leading-[0.95] tracking-tight md:text-5xl">
              Visit the dojo<span className="text-blood">.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/55">
              Your first class is the hardest step. Come watch a session, meet the instructors and ask anything.
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="t-eyebrow mb-5 text-paper/60">Contact</h3>
              <address className="space-y-2 text-sm not-italic">
                <a href={`mailto:${contact.email}`} className="u-link block">
                  {contact.email}
                </a>
                <span className="block text-paper/70">{contact.phone}</span>
                {contact.address.map((l) => (
                  <span key={l} className="block text-paper/70">
                    {l}
                  </span>
                ))}
              </address>
            </div>
            <div>
              <h3 className="t-eyebrow mb-5 text-paper/60">Training hours</h3>
              <dl className="space-y-2 text-sm">
                {contact.hours.map((h) => (
                  <div key={h.day} className="flex justify-between gap-4 sm:block">
                    <dt className="text-paper">{h.day}</dt>
                    <dd className="text-paper/60">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className="t-eyebrow mb-5 text-paper/60">Programs</h3>
              <ul className="space-y-2 text-sm">
                {programs.map((p) => (
                  <li key={p.id}>
                    <a href={`#${p.id}`} className="u-link">
                      {p.name}
                    </a>{" "}
                    <span className="text-paper/60">· {formatAges(p.ages)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="mt-24 select-none whitespace-nowrap font-display text-[8vw] font-extrabold uppercase leading-[0.8] tracking-[-0.05em] text-paper/[0.06]"
        >
          Kairo Dojo
        </div>

        <div className="mt-8 flex flex-col gap-6 border-t border-white/10 pt-8 text-xs text-paper/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {brand.name}. {brand.tagline}
          </p>
          <ul className="flex flex-wrap gap-6">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="u-link uppercase tracking-[0.2em]">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#top" className="group inline-flex items-center gap-3 uppercase tracking-[0.2em] text-paper/70 hover:text-paper">
            Back to top
            <span className="grid h-9 w-9 place-items-center border border-white/20 transition-colors group-hover:border-blood group-hover:bg-blood">
              <ArrowUp size={14} aria-hidden />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
