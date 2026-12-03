"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/site/nav";
import { Logo } from "./Logo";

export function Header({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const dark = pathname === "/" || /^\/(product|solutions|about-us|careers|contact-us|demo|lab|construction|progressproof-field|pricing)/.test(pathname);

  useEffect(() => { setOpen(null); setMobile(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(null), setMobile(false));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; }, [mobile]);

  const solid = scrolled || !dark || mobile;
  const light = !solid; // white text over dark hero

  return (
    <header ref={ref} className="fixed inset-x-0 top-0 z-50">
      {!dismissed && pathname === "/" && (
        <div className="bg-accent text-ink">
          <div className="container-lg flex items-center justify-between gap-4 py-2.5 text-sm">
            <p className="min-w-0"><span className="mr-2 text-[11px] font-semibold uppercase tracking-[0.12em]">Live webinar</span><span className="hidden sm:inline">Construction progress benchmarks for operational excellence</span><span className="sm:hidden">Progress benchmarks webinar</span></p>
            <div className="flex items-center gap-4"><Link href="/resources/webinar" className="font-medium underline-offset-4 hover:underline">Register now →</Link>
              <button aria-label="Dismiss announcement" onClick={() => setDismissed(true)} className="grid h-7 w-7 place-items-center rounded-full bg-ink/10 hover:bg-ink/20">×</button></div>
          </div>
        </div>
      )}
      <div className={`transition-colors duration-300 ${solid ? "bg-paper/95 text-ink shadow-[0_2px_18px_rgba(0,0,0,.08)] backdrop-blur" : "bg-transparent text-white"}`}>
        <div className="container-lg flex h-[72px] items-center justify-between">
          <Link href="/" aria-label="ProgressProof home"><Logo onDark={light} /></Link>
          <nav aria-label="Main" className="hidden xl:flex items-center gap-1">
            {NAV.map((g) => g.sections[0].links.length === 1 && g.sections.length === 1 ? (
              <Link key={g.label} href={g.sections[0].links[0].href} className="px-4 py-2 text-[1.02rem] hover:opacity-70">{g.label}</Link>
            ) : (
              <div key={g.label} className="relative" onMouseEnter={() => setOpen(g.label)} onMouseLeave={() => setOpen(null)}>
                <button aria-expanded={open === g.label} aria-haspopup="true" onClick={() => setOpen(open === g.label ? null : g.label)} className="flex items-center gap-1.5 px-4 py-2 text-[1.02rem] hover:opacity-70">
                  {g.label}<svg width="10" height="6" viewBox="0 0 10 6" className={`transition-transform ${open === g.label ? "rotate-180" : ""}`}><path d="m1 1 4 4 4-4" stroke="currentColor" fill="none" strokeWidth="1.5" /></svg>
                </button>
                {open === g.label && (
                  <div className={`absolute left-0 top-full pt-2 ${g.sections.length > 1 ? "w-[760px] -ml-40" : "w-[320px]"}`}>
                    <div className="grid gap-8 border border-line bg-paper p-7 text-ink shadow-xl" style={{ gridTemplateColumns: `repeat(${g.sections.length}, minmax(0,1fr))` }}>
                      {g.sections.map((s, i) => (
                        <div key={i}>
                          {s.heading && <p className="mb-3 text-xs uppercase tracking-[0.12em] text-indigo">{s.heading}</p>}
                          <ul className="space-y-1">{s.links.map((l) => (
                            <li key={l.href}><Link href={l.href} className="group block py-1.5 leading-tight hover:text-indigo"><span className="text-[1rem]">{l.label}</span>{l.note && <span className="block text-sm text-grey">{l.note}</span>}</Link></li>
                          ))}</ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {signedIn ? (
              <Link href="/app" className="hidden sm:inline-flex btn btn-accent !py-3 !px-5 !text-base">Open app</Link>
            ) : (
              <>
                <Link href="/login" className="hidden sm:inline px-3 py-2 hover:opacity-70">Log in</Link>
                <Link href="/demo" className="hidden sm:inline-flex btn btn-accent !py-3 !px-5 !text-base">Get a demo</Link>
              </>
            )}
            <button aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} onClick={() => setMobile(!mobile)} className="xl:hidden grid h-11 w-11 place-items-center">
              <span className="block w-7 space-y-[7px]"><i className={`block h-[2px] bg-current transition-transform ${mobile ? "translate-y-[9px] rotate-45" : ""}`} /><i className={`block h-[2px] bg-current transition-opacity ${mobile ? "opacity-0" : ""}`} /><i className={`block h-[2px] bg-current transition-transform ${mobile ? "-translate-y-[9px] -rotate-45" : ""}`} /></span>
            </button>
          </div>
        </div>
      </div>
      {mobile && (
        <div className="xl:hidden fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto bg-paper text-ink">
          <div className="container-lg py-6">
            {NAV.map((g) => (
              <details key={g.label} className="border-b border-line py-1" open={g.sections.length === 1 && g.sections[0].links.length === 1}>
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-2xl">{g.label}<span aria-hidden>+</span></summary>
                <div className="pb-4 pl-1">{g.sections.map((s, i) => (<div key={i} className="mb-4">{s.heading && <p className="mb-2 text-xs uppercase tracking-[0.12em] text-indigo">{s.heading}</p>}{s.links.map((l) => <Link key={l.href} href={l.href} className="block py-2 text-lg">{l.label}</Link>)}</div>))}</div>
              </details>
            ))}
            <div className="mt-8 flex flex-col gap-3">
              {signedIn ? <Link href="/app" className="btn btn-accent justify-center">Open app</Link> : (<><Link href="/demo" className="btn btn-accent justify-center">Get a demo</Link><Link href="/login" className="btn btn-outline-dark justify-center">Log in</Link><Link href="/signup" className="btn btn-dark justify-center">Start free</Link></>)}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
