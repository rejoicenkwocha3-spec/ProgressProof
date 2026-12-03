"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "../Logo";

const ITEMS = [
  { href: "/app", label: "Dashboard", exact: true }, { href: "/app/projects", label: "Projects" },
  { href: "/app/notifications", label: "Notifications" }, { href: "/app/billing", label: "Billing" }, { href: "/app/settings", label: "Settings" },
];

export function AppNav({ name, email, unread, admin }: { name: string; email: string; unread: number; admin: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = admin ? [...ITEMS, { href: "/app/admin", label: "Admin" }] : ITEMS;
  const nav = (
    <nav aria-label="App" className="flex-1 space-y-1">
      {items.map((i) => {
        const on = i.exact ? pathname === i.href : pathname.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined} className={`flex items-center justify-between px-4 py-3 text-[1.02rem] transition-colors ${on ? "bg-accent text-ink" : "text-white/80 hover:bg-white/10"}`}>
            {i.label}{i.label === "Notifications" && unread > 0 && <span className="rounded-full bg-indigo px-2 py-0.5 text-xs text-white">{unread}</span>}
          </Link>
        );
      })}
    </nav>
  );
  const foot = (
    <div className="border-t border-white/15 pt-4">
      <p className="truncate text-sm">{name || "Account"}</p><p className="truncate text-xs text-white/55">{email}</p>
      <form action="/auth/signout" method="post" className="mt-3"><button className="text-sm text-white/70 underline hover:text-white">Log out</button></form>
    </div>
  );
  return (
    <>
      <aside className="section-dark sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col gap-8 p-5 lg:flex"><Link href="/app"><Logo onDark /></Link>{nav}{foot}</aside>
      <div className="section-dark sticky top-0 z-40 flex items-center justify-between px-5 py-3 lg:hidden">
        <Link href="/app"><Logo onDark size={28} /></Link>
        <button aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)} className="px-3 py-2 text-sm">{open ? "Close" : "Menu"}</button>
        {open && <div className="section-dark fixed inset-x-0 top-[56px] flex h-[calc(100vh-56px)] flex-col gap-6 p-5">{nav}{foot}</div>}
      </div>
    </>
  );
}
