"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function ProjectTabs({ id }: { id: string }) {
  const p = usePathname();
  const tabs = [["Overview", ""], ["Schedule", "/schedule"], ["Captures", "/captures"], ["Deviations", "/deviations"]];
  return (
    <nav aria-label="Project" className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map(([l, s]) => { const href = `/app/projects/${id}${s}`; const on = p === href; return (
        <Link key={l} href={href} aria-current={on ? "page" : undefined} className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 ${on ? "border-ink font-medium" : "border-transparent text-charcoal hover:text-ink"}`}>{l}</Link>); })}
    </nav>
  );
}
