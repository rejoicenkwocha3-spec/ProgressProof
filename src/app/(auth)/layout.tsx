import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SiteScene } from "@/components/Mock";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-20">
        <Link href="/" aria-label="ProgressProof home"><Logo /></Link>
        <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-12">{children}</main>
        <p className="text-sm text-grey">© {new Date().getFullYear()} ProgressProof · <Link href="/privacy-policy" className="underline">Privacy</Link></p>
      </div>
      <aside className="section-dark relative hidden overflow-hidden lg:block" aria-hidden="true">
        <div className="dot-grid absolute inset-0 opacity-60" />
        <div className="absolute inset-0 opacity-50"><SiteScene seed={2} /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-14"><p className="font-display text-4xl leading-tight">See what's really built.<br /><span className="text-accent">Prove it every week.</span></p></div>
      </aside>
    </div>
  );
}
