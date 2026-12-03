"use client";
import { useState } from "react";

export function FaqList({ items, dark = false }: { items: { q: string; a: string }[]; dark?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className={`border-t ${dark ? "border-white/25" : "border-line"}`}>
      {items.map((it, i) => (
        <div key={it.q} className={`border-b ${dark ? "border-white/25" : "border-line"}`}>
          <h3>
            <button aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-xl sm:text-2xl">
              <span>{it.q}</span>
              <span aria-hidden className={`relative h-5 w-5 shrink-0 transition-transform ${open === i ? "rotate-45" : ""}`}><i className="absolute left-0 top-1/2 h-[2px] w-full bg-current" /><i className="absolute left-1/2 top-0 h-full w-[2px] bg-current" /></span>
            </button>
          </h3>
          <div id={`faq-${i}`} role="region" hidden={open !== i} className="pb-7 pr-10 text-[1.05rem] leading-relaxed opacity-85">{it.a}</div>
        </div>
      ))}
    </div>
  );
}
