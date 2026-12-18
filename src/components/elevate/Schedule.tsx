"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { classMatches, contact, schedule, type DisciplineKey } from "@/content/elevate";

const FILTERS: { key: DisciplineKey | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "boxing", label: "Boxing" },
  { key: "kickboxing", label: "Kickboxing" },
  { key: "taekwondo", label: "Taekwondo" },
  { key: "personal", label: "Personal Training" },
];

export function Schedule() {
  const [filter, setFilter] = useState<DisciplineKey | "all">("all");
  const rows = schedule
    .map((r) => ({ ...r, classes: r.classes.filter((c) => classMatches(c.label, filter)) }))
    .filter((r) => r.classes.length);

  return (
    <section id="schedule" aria-labelledby="schedule-title" className="cv-auto relative bg-paper text-ink">
      <div className="mx-auto max-w-[1840px] px-5 py-24 md:px-10 md:py-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5 xl:col-span-4">
            <p className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-ink/60">
              <span className="text-blood-deep">03</span>
              <span className="h-px w-10 bg-ink/25" />
              Training schedule
            </p>
            <h2 id="schedule-title" className="font-display text-[clamp(2.1rem,3.7vw,4.4rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.04em]">
              Every day,
              <br />
              the same rhythm<span className="text-blood">.</span>
            </h2>
            <p className="mt-6 max-w-[26rem] text-[15px] leading-relaxed text-ink/70">
              The timetable is the same every day the gym is open — Monday to Friday, 10:00 to 22:00 — so there is always a class that fits.
            </p>
            <dl className="mt-8 space-y-2 text-sm">
              {contact.hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-6 border-b border-ink/10 pb-2 sm:max-w-[22rem]">
                  <dt className="text-ink/60">{h.days}</dt>
                  <dd className="font-medium">{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="min-w-0 lg:col-span-7 xl:col-span-8">
            <div role="group" aria-label="Filter classes by discipline" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:px-0">
              {FILTERS.map((f) => {
                const on = filter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilter(f.key)}
                    className={`shrink-0 whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 ${
                      on ? "bg-ink text-paper" : "bg-transparent text-ink/70 shadow-[inset_0_0_0_1px_rgba(11,11,13,.18)] hover:text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <p aria-live="polite" className="sr-only">
              {filter === "personal" ? "Personal training is arranged individually." : `${rows.length} time slots shown.`}
            </p>

            {filter === "personal" ? (
              <div className="mt-8 border-t border-ink/15 pt-10">
                <p className="font-display text-[clamp(1.6rem,3vw,2.6rem)] font-bold uppercase leading-tight tracking-[-0.02em]">
                  Arranged around you.
                </p>
                <p className="mt-4 max-w-[34rem] text-[15px] leading-relaxed text-ink/70">
                  One-to-one sessions are not on the group timetable. Contact the academy to agree times that suit your goals.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={contact.whatsappHref} target="_blank" rel="noreferrer" className="btn btn-red">
                    Message on WhatsApp <ArrowUpRight size={14} aria-hidden />
                  </a>
                  <a href={contact.phoneHref} className="btn btn-ghost on-light">
                    {contact.phone}
                  </a>
                </div>
              </div>
            ) : (
              <table className="mt-8 w-full border-collapse text-left">
                <caption className="sr-only">Class times, Monday to Friday</caption>
                <thead>
                  <tr className="border-b border-ink/15 text-[10px] uppercase tracking-[0.28em] text-ink/65">
                    <th scope="col" className="py-3 pr-4 font-medium">Time</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Class</th>
                    <th scope="col" className="hidden py-3 font-medium sm:table-cell">Group</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) =>
                    r.classes.map((c) => (
                      <tr key={r.time + c.label} className="group border-b border-ink/10 transition-colors duration-300 hover:bg-ink hover:text-paper">
                        <th scope="row" className="whitespace-nowrap py-5 pl-0 pr-4 font-display text-[15px] font-bold tabular-nums tracking-tight transition-[padding] duration-300 group-hover:pl-3 md:text-lg">
                          {r.time}
                        </th>
                        <td className="py-5 pr-4">
                          <span className="font-medium uppercase tracking-[0.06em]">{c.label}</span>
                          <span className="mt-1 block text-xs text-current/60 sm:hidden">{c.level ?? "—"}</span>
                        </td>
                        <td className="hidden py-5 text-sm text-current/70 sm:table-cell">{c.level ?? "—"}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            )}
            <p className="mt-6 text-xs text-ink/65">
              Source: the academy&apos;s published timetable. A dash means the timetable lists no group for that class.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
