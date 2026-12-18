import { ElevateLogo } from "./ElevateLogo";
import { brand, contact, nav } from "@/content/elevate";

export function SiteFooter() {
  return (
    <footer className="cv-auto border-t border-white/10 bg-ink text-paper">
      <div className="mx-auto grid max-w-[1840px] gap-10 px-5 py-14 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <ElevateLogo />
          <p className="mt-5 max-w-[28rem] text-sm leading-relaxed text-paper/65">{brand.intro}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <ul className="space-y-2 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="u-link text-paper/75 hover:text-paper">{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-2 text-sm text-paper/75 md:col-span-4">
          <p>{contact.address}</p>
          <p><a href={contact.phoneHref} className="u-link">{contact.phone}</a></p>
          <p><a href={`mailto:${contact.email}`} className="u-link break-all">{contact.email}</a></p>
          <p><a href={contact.instagram} target="_blank" rel="noreferrer" className="u-link">Instagram</a></p>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1840px] flex-wrap justify-between gap-3 border-t border-white/10 px-5 py-6 text-xs text-paper/50 md:px-10">
        <p>© 2026 Elevate Academy, Tirana.</p>
        <p>Box · Kickbox · Taekwondo · Personal Training</p>
      </div>
    </footer>
  );
}
