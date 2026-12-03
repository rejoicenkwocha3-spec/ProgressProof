"use client";
import { useState } from "react";
import { Mock, type MockKind } from "./Mock";
import Link from "next/link";
import type { Cta } from "@/lib/site/types";

export function TabsVertical({ title, items }: { title: string; items: { title: string; body: string; cta?: Cta; mock: MockKind }[] }) {
  const [i, setI] = useState(0);
  return (
    <section className="section-dark py-20 lg:py-28">
      <div className="container-lg">
        <h2 className="h-xl mb-12 lg:mb-16">{title}</h2>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div role="tablist" aria-orientation="vertical" className="space-y-1">
            {items.map((it, k) => (
              <div key={it.title} className={`border-l-2 pl-6 py-4 transition-colors ${k === i ? "border-accent" : "border-white/20"}`}>
                <button role="tab" id={`tab-${k}`} aria-selected={k === i} aria-controls="tab-panel" onClick={() => setI(k)} className={`font-display text-2xl text-left sm:text-3xl ${k === i ? "text-white" : "text-white/50 hover:text-white/80"}`}>
                  <span className="mr-3 text-base text-accent">0{k + 1}</span>{it.title}
                </button>
                {k === i && (
                  <div className="mt-3 max-w-md text-white/80">
                    <p>{it.body}</p>
                    {it.cta && <Link href={it.cta.href} className="mt-4 inline-block text-accent underline-offset-4 hover:underline">{it.cta.label} →</Link>}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${i}`} key={i} className="reveal self-start"><Mock kind={items[i].mock} /></div>
        </div>
      </div>
    </section>
  );
}
