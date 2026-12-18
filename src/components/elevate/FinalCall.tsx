import Image from "next/image";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { contact, images } from "@/content/elevate";

/** Final call to action + verified contact details. */
export function FinalCall() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="cv-auto relative overflow-hidden bg-ink text-paper">
      <div aria-hidden className="absolute inset-0">
        <Image src={images.exterior} alt="" fill sizes="100vw" className="object-cover opacity-[0.28]" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/60 to-ink" />
      </div>
      <div id="book" className="relative mx-auto max-w-[1840px] px-5 pb-16 pt-28 md:px-10 md:pt-40">
        <p className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.32em] text-paper/70">
          <span className="text-blood">07</span>
          <span className="h-px w-10 bg-paper/30" />
          First class free
        </p>
        <h2 id="contact-title" className="max-w-[13ch] font-display text-[clamp(2.6rem,8.4vw,9.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.045em]">
          Your next level starts here<span className="text-blood">.</span>
        </h2>
        <p className="mt-8 max-w-[34rem] text-base leading-relaxed text-paper/80">{contact.trial}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <a href={contact.whatsappHref} target="_blank" rel="noreferrer" className="btn btn-red justify-center">
            Book your free class <ArrowUpRight size={14} aria-hidden />
          </a>
          <a href="#schedule" className="btn btn-ghost on-dark justify-center">
            View class schedule <ArrowDown size={14} aria-hidden />
          </a>
        </div>

        <div className="mt-24 grid gap-10 border-t border-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-paper/55">Phone</p>
            <a href={contact.phoneHref} className="u-link mt-3 inline-block text-lg">{contact.phone}</a>
            <a href={contact.whatsappHref} target="_blank" rel="noreferrer" className="u-link mt-1 block w-fit text-sm text-paper/70">
              WhatsApp {contact.phone2}
            </a>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-paper/55">Email</p>
            <a href={`mailto:${contact.email}`} className="u-link mt-3 inline-block break-all text-lg">{contact.email}</a>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-paper/55">Address</p>
            <a href={contact.mapsHref} target="_blank" rel="noreferrer" className="u-link mt-3 inline-block text-lg">{contact.address}</a>
            <a href={contact.instagram} target="_blank" rel="noreferrer" className="u-link mt-1 block w-fit text-sm text-paper/70">Instagram @elevate__academy</a>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-paper/55">Opening hours</p>
            <dl className="mt-3 space-y-1">
              {contact.hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 text-sm">
                  <dt className="text-paper/70">{h.days}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
