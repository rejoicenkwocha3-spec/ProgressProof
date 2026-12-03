import Link from "next/link";
import { FOOTER_COLS } from "@/lib/site/nav";
import { Logo } from "./Logo";
import { LeadForm } from "./LeadForm";

export function Footer() {
  return (
    <footer className="section-dark">
      <div className="container-lg py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2.8fr]">
          <div>
            <Logo onDark size={38} />
            <p className="mt-6 max-w-sm text-white/70">Progress you can prove. Site captures, schedule and design, compared automatically so every decision starts from the same facts.</p>
            <p className="mt-8 mb-3 font-display text-lg">Stay up to date</p>
            <LeadForm kind="newsletter" dark />
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {FOOTER_COLS.map((c) => (
              <div key={c.title}>
                <p className="mb-4 text-xs uppercase tracking-[0.12em] text-accent">{c.title}</p>
                <ul className="space-y-2.5 text-[0.98rem]">{c.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className="text-white/80 hover:text-white">{l.label}</Link></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-4 border-t border-white/15 pt-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ProgressProof. All rights reserved.</p>
          <div className="flex gap-6"><Link href="/privacy-policy" className="hover:text-white">Privacy policy</Link><Link href="/cookie-notice" className="hover:text-white">Cookie notice</Link><Link href="/contact-us" className="hover:text-white">Contact</Link></div>
        </div>
      </div>
    </footer>
  );
}
