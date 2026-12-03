import Link from "next/link";
import type { ReactNode } from "react";
import type { Cta, Section } from "@/lib/site/types";
import { Mock, SiteScene } from "./Mock";
import { Icon } from "./Icon";
import { FaqList } from "./Faq";
import { TabsVertical } from "./Tabs";
import { LeadForm } from "./LeadForm";
import { PLANS } from "@/lib/plans";
import { RESOURCES, KIND_LABEL, resourceHref, bySlug } from "@/lib/site/resources";

function CtaButton({ cta, dark = false }: { cta: Cta; dark?: boolean }) {
  const v = cta.variant ?? "accent";
  const cls = v === "accent" ? "btn-accent" : v === "dark" ? "btn-dark" : dark ? "btn-outline-light" : "btn-outline-dark";
  return <Link href={cta.href} className={`btn ${cls}`}>{cta.label}</Link>;
}

function Tag({ children, dark = false, indigo = true }: { children: ReactNode; dark?: boolean; indigo?: boolean }) {
  return <small className={`tag ${dark ? "text-white" : indigo ? "tag-indigo" : ""}`}>{children}</small>;
}

function Hero({ s }: { s: Extract<Section, { t: "hero" }> }) {
  const home = s.variant === "home";
  return (
    <section className={`section-dark relative overflow-hidden ${home ? "pt-[150px] pb-24 lg:pb-32 min-h-[88vh]" : "pt-[150px] pb-20 lg:pb-28"}`}>
      <div className="dot-grid absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute right-[14%] top-[34%] hidden lg:block" aria-hidden="true" style={{ animation: "pulseplus 3.2s ease-in-out infinite" }}>
        <i className="absolute left-0 top-[20px] h-[5px] w-[45px] bg-accent" /><i className="absolute left-[20px] top-0 h-[45px] w-[5px] bg-accent" />
      </div>
      {(home || s.variant === "product" || s.variant === "solutions") && (
        <div className="absolute inset-y-0 right-0 hidden w-[46%] lg:block" aria-hidden="true">
          <div className="absolute inset-0 opacity-45 [mask-image:linear-gradient(to_left,black_30%,transparent)]"><SiteScene seed={s.title.length % 5} /></div>
          <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-accent/20 to-transparent" style={{ animation: "sweep 6s ease-in-out infinite" }} />
        </div>
      )}
      <div className="container-lg relative">
        {s.crumbs && (
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-white/60"><ol className="flex flex-wrap gap-2">{s.crumbs.map((c, i) => <li key={c.label} className="flex gap-2">{i > 0 && <span>/</span>}{c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}</li>)}</ol></nav>
        )}
        <div className="max-w-[860px]">
          {s.tag && <div className="reveal"><small className="tag text-white">{s.tag}</small></div>}
          <h1 className={`mt-6 reveal ${home ? "h-hero" : "h-xl"}`}>{s.title}</h1>
          {s.sub && <h2 className="mt-5 font-display text-2xl text-accent sm:text-3xl reveal">{s.sub}</h2>}
          {s.body && <p className="mt-6 max-w-[620px] text-lg text-white/85 reveal">{s.body}</p>}
          {s.ctas && <div className="mt-9 flex flex-wrap gap-4 reveal">{s.ctas.map((c) => <CtaButton key={c.label} cta={c} dark />)}</div>}
        </div>
        {s.mock && <div className="mt-14 max-w-3xl lg:hidden"><Mock kind={s.mock} /></div>}
      </div>
    </section>
  );
}

function TextMedia({ s }: { s: Extract<Section, { t: "textMedia" }> }) {
  const cols = s.ratio === "50-50" ? "lg:grid-cols-2" : "lg:grid-cols-[0.8fr_1.2fr]";
  const H = (s.level === 3 ? "h3" : "h2") as "h2" | "h3";
  return (
    <section className="py-14 lg:py-20">
      <div className="container-lg">
        <div className={`grid items-center gap-10 lg:gap-20 ${cols}`}>
          <div className={s.reverse ? "lg:order-2" : ""}>
            {s.tag && <Tag>{s.tag}</Tag>}
            <H className={`${s.tag ? "mt-6" : ""} ${s.level === 3 ? "h-lg" : "h-xl"}`}>{s.title}</H>
            <div className="mt-6 max-w-[520px] space-y-4 text-[1.1rem] text-charcoal">{s.body.map((p) => <p key={p}>{p}</p>)}</div>
            {s.cta && <div className="mt-8"><CtaButton cta={{ variant: "dark", ...s.cta }} /></div>}
          </div>
          <div className={s.reverse ? "lg:order-1" : ""}><Mock kind={s.mock} /></div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label, dark }: { value: string; label: string; dark?: boolean }) {
  return <div><p className={`font-display text-6xl tracking-tight sm:text-7xl ${dark ? "text-accent" : ""}`}>{value}</p><p className={`mt-3 max-w-[260px] ${dark ? "text-white/75" : "text-charcoal"}`}>{label}</p></div>;
}

export function RenderSection({ s }: { s: Section }) {
  switch (s.t) {
    case "hero": return <Hero s={s} />;
    case "strip":
      return (
        <section className="relative overflow-hidden bg-[#1f1f1f] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(60%_160%_at_20%_50%,rgba(229,241,0,.22),transparent)]" aria-hidden="true" />
          <div className="container-lg relative flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4"><small className="tag text-accent">{s.tag}</small><p><strong className="font-medium">{s.strong}</strong> <span className="text-white/80">{s.text}</span></p></div>
            <Link href={s.href} className="shrink-0 border-b border-accent pb-0.5 text-accent hover:opacity-80">{s.label} →</Link>
          </div>
        </section>
      );
    case "logos":
      return (
        <section className="overflow-hidden border-b border-line py-10" aria-label={s.title ?? "Works with"}>
          {s.title && <p className="container-lg mb-6 text-sm uppercase tracking-[0.12em] text-grey">{s.title}</p>}
          <div className="marquee" aria-hidden="false">
            {[...s.items, ...s.items].map((t, i) => <span key={i} className="mx-10 whitespace-nowrap font-display text-2xl text-charcoal/70 sm:mx-14 sm:text-3xl">{t}</span>)}
          </div>
        </section>
      );
    case "heading": {
      const H = (s.level === 3 ? "h3" : "h2") as "h2" | "h3";
      return (
        <section className="pt-16 pb-6 lg:pt-24"><div className={`container-lg ${s.align === "left" ? "" : "text-center"}`}>
          <H className={`${s.size === "md" || s.level === 3 ? "h-lg" : "h-xl"} ${s.align === "left" ? "" : "mx-auto max-w-[900px]"}`}>{s.text}</H>
          {s.sub && <p className="mx-auto mt-4 max-w-[640px] text-lg text-charcoal">{s.sub}</p>}
        </div></section>
      );
    }
    case "textMedia": return <TextMedia s={s} />;
    case "feedback":
      return (
        <section className="py-10 lg:py-14"><div className="container-lg">
          <div className="grid gap-5 lg:grid-cols-3">
            {s.items.map((it) => (
              <figure key={it.quote} className="flex flex-col overflow-hidden bg-mist">
                <div className="h-48 relative"><Mock kind={it.mock} className="!aspect-auto h-full" /></div>
                <blockquote className="flex-1 p-7 font-display text-[1.45rem] leading-[1.2] tracking-tight">“{it.quote}”</blockquote>
                <figcaption className="px-7 pb-7 text-charcoal">{it.who}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-sm text-grey">{s.note ?? "Sample feedback shown for layout. Replace with approved customer quotes before launch."}</p>
        </div></section>
      );
    case "quote":
      return (
        <section className="py-16 lg:py-24"><div className="container-lg grid items-center gap-10 lg:grid-cols-2">
          <Mock kind="boardroom" />
          <figure><span className="font-display text-7xl leading-none text-accent-dark" aria-hidden>“</span><blockquote className="-mt-4 font-display text-3xl leading-tight sm:text-4xl">{s.quote}</blockquote><figcaption className="mt-6 text-charcoal">{s.who}</figcaption><p className="mt-3 text-sm text-grey">Sample quote for layout.</p></figure>
        </div></section>
      );
    case "featuresColumns":
      return (
        <section className="section-dark relative py-20 lg:py-28"><div className="dot-grid absolute inset-0 opacity-40" aria-hidden /><div className="container-lg relative">
          <h2 className="h-xl mx-auto mb-16 max-w-[860px] text-center">{s.title}</h2>
          {s.groups.map((g) => (
            <div key={g.label} className="mb-14 last:mb-0">
              <h3 className="mb-8 border-b border-white/20 pb-4 text-sm uppercase tracking-[0.14em] text-accent">{g.label}</h3>
              <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
                {g.items.map((it) => (
                  <div key={it.title} className="flex gap-6"><Icon name={it.icon} size={44} className="shrink-0 text-accent" /><div><h4 className="font-display text-[1.6rem] leading-tight">{it.title}</h4><p className="mt-3 text-white/65">{it.body}</p></div></div>
                ))}
              </div>
            </div>
          ))}
        </div></section>
      );
    case "audience":
      return (
        <section className="py-10"><div className="container-lg grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-4">
          {s.items.map((it) => (
            <Link key={it.title} href={it.href} className="group flex min-h-[260px] flex-col justify-between border-b border-r border-line p-7 transition-colors hover:bg-accent">
              <div><h3 className="font-display text-3xl">{it.title}</h3><p className="mt-4 text-charcoal group-hover:text-ink">{it.body}</p></div>
              <span className="mt-8 text-2xl transition-transform group-hover:translate-x-2" aria-hidden>→</span>
            </Link>
          ))}
        </div></section>
      );
    case "platformCards":
      return (
        <section className="py-4"><div className="container-lg grid gap-5 md:grid-cols-3">
          {s.items.map((it) => (
            <Link key={it.title} href={it.href} className="group relative block overflow-hidden bg-ink text-white" style={{ aspectRatio: "4 / 4.4" }}>
              <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"><SiteScene seed={it.seed} /></div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7"><h4 className="font-display text-3xl">{it.title}</h4><p className="mt-2 text-white/80">{it.body}</p></div>
              <span className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-accent text-ink transition-transform group-hover:rotate-45" aria-hidden>↗</span>
            </Link>
          ))}
        </div></section>
      );
    case "featuresVertical":
      return (
        <section className="py-12 lg:py-16"><div className="container-lg">
          {s.title && <h2 className="h-xl mb-12">{s.title}</h2>}
          <div className="grid gap-px bg-line md:grid-cols-3">
            {s.items.map((it) => (
              <div key={it.title} className="bg-paper p-8">
                <Icon name={it.icon ?? "layers"} size={40} className="text-ink" />
                {it.kicker && <p className="mt-6 text-xs uppercase tracking-[0.12em] text-indigo">{it.kicker}</p>}
                <h3 className={`font-display text-[1.65rem] leading-tight ${it.kicker ? "mt-2" : "mt-6"}`}>{it.title}</h3>
                <p className="mt-3 text-charcoal">{it.body}</p>
                {it.link && <Link href={it.link.href} className="mt-5 inline-block border-b border-ink pb-0.5 hover:opacity-70">{it.link.label} →</Link>}
              </div>
            ))}
          </div>
        </div></section>
      );
    case "tabs": return <TabsVertical title={s.title} items={s.items} />;
    case "featuresCards":
      return (
        <section className="py-8 lg:py-12"><div className="container-lg grid gap-5 md:grid-cols-2">
          {s.items.map((it) => (
            <article key={it.title} className="overflow-hidden bg-mist"><div className="p-8 pb-6"><h3 className="font-display text-3xl">{it.title}</h3><p className="mt-2 text-charcoal">{it.body}</p></div><div className="px-8 pb-8"><Mock kind={it.mock} /></div></article>
          ))}
        </div></section>
      );
    case "stats":
      return (
        <section className={`py-16 lg:py-24 ${s.dark ? "section-dark" : ""}`}><div className="container-lg">
          {s.title && <h2 className="h-xl mb-12 max-w-[760px]">{s.title}</h2>}
          <div className="grid gap-10 border-t pt-10 sm:grid-cols-3" style={{ borderColor: s.dark ? "rgba(255,255,255,.25)" : "var(--color-line)" }}>{s.items.map((it) => <Stat key={it.label} {...it} dark={s.dark} />)}</div>
          {s.note && <p className="mt-8 text-sm text-grey">{s.note}</p>}
        </div></section>
      );
    case "faq":
      return (
        <section className="py-16 lg:py-24"><div className="container-lg grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20"><h2 className="h-lg">{s.title}</h2><FaqList items={s.items} /></div></section>
      );
    case "security":
      return (
        <section className="py-16 lg:py-20"><div className="container-lg grid items-center gap-10 border border-line bg-white p-8 lg:grid-cols-2 lg:p-14">
          <div><Tag>Security</Tag><h3 className="h-lg mt-6">{s.title}</h3><p className="mt-5 max-w-[480px] text-lg text-charcoal">{s.body}</p></div>
          <ul className="grid grid-cols-2 gap-4">{s.badges.map((b) => <li key={b} className="flex items-center gap-3 border border-line p-4"><Icon name="shield" size={28} className="shrink-0 text-ink" /><span className="text-sm leading-tight">{b}</span></li>)}</ul>
        </div></section>
      );
    case "related": {
      const items = s.items.map(bySlug).filter(Boolean) as typeof RESOURCES;
      return (
        <>
          <section className="pt-14 pb-6"><div className="container-lg"><h3 className="h-md">{s.title ?? "Dig into more."}</h3></div></section>
          <ResourceGrid items={items} />
        </>
      );
    }
    case "cta":
      return (
        <section className="section-dark relative overflow-hidden py-24 lg:py-32">
          <div className="absolute inset-0 opacity-40"><SiteScene seed={4} /></div><div className="absolute inset-0 bg-ink/70" />
          <div className="container-lg relative text-center"><h2 className="h-xl mx-auto max-w-[800px]">{s.title ?? "Ready to build without blind spots?"}</h2><div className="mt-9"><CtaButton cta={s.cta ?? { label: "Get started", href: "/signup" }} /></div></div>
        </section>
      );
    case "form":
      return (
        <section className="py-16 lg:py-24"><div className="container-lg grid gap-12 lg:grid-cols-2">
          <div><h2 className="h-lg">{s.title}</h2>{s.body && <p className="mt-5 max-w-[480px] text-lg text-charcoal">{s.body}</p>}</div>
          <div className="border border-line bg-white p-7 lg:p-10"><LeadForm kind={s.kind} /></div>
        </div></section>
      );
    case "pricing": return <Pricing />;
    case "cards":
      return (
        <section className="py-12"><div className="container-lg grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {s.items.map((it) => (
            <Link key={it.title} href={it.href} className="group flex flex-col bg-mist transition-colors hover:bg-accent">
              <div className="relative aspect-[16/10] overflow-hidden"><SiteScene seed={it.seed} /></div>
              <div className="flex flex-1 flex-col p-6"><small className="text-xs uppercase tracking-[0.12em] text-indigo group-hover:text-ink">{it.tag}</small><h3 className="mt-3 font-display text-2xl leading-tight">{it.title}</h3><p className="mt-3 flex-1 text-charcoal">{it.body}</p></div>
            </Link>
          ))}
        </div></section>
      );
    case "prose":
      return (
        <section className="py-16"><div className="container-lg max-w-[820px] space-y-10">{s.blocks.map((b, i) => <div key={i}>{b.h && <h2 className="h-md mb-4">{b.h}</h2>}<div className="space-y-4 text-charcoal">{b.p.map((p) => <p key={p}>{p}</p>)}</div></div>)}</div></section>
      );
    case "principles":
      return (
        <section className="py-16 lg:py-24"><div className="container-lg"><h2 className="h-xl mb-12 max-w-[760px]">{s.title}</h2>
          <div className="grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">{s.items.map((it, i) => <div key={it.title} className="bg-paper p-8"><p className="font-display text-4xl text-indigo">0{i + 1}</p><h3 className="mt-6 font-display text-2xl">{it.title}</h3><p className="mt-3 text-charcoal">{it.body}</p></div>)}</div>
        </div></section>
      );
  }
}

export function ResourceGrid({ items }: { items: typeof RESOURCES }) {
  return (
    <section className="py-6 pb-16"><div className="container-lg grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => (
        <Link key={r.slug} href={resourceHref(r)} className="group flex flex-col bg-mist transition-colors hover:bg-accent">
          <div className="relative aspect-[16/10] overflow-hidden"><div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"><SiteScene seed={r.seed} /></div></div>
          <div className="p-6"><small className="text-xs uppercase tracking-[0.12em] text-indigo group-hover:text-ink">{KIND_LABEL[r.kind]}</small><h3 className="mt-3 font-display text-[1.45rem] leading-tight">{r.title}</h3></div>
        </Link>
      ))}
    </div></section>
  );
}

function Pricing() {
  return (
    <section className="py-12 lg:py-16"><div className="container-lg">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p) => (
          <div key={p.id} className={`flex flex-col border p-7 ${p.highlight ? "border-ink bg-ink text-paper" : "border-line bg-white"}`}>
            {p.highlight && <small className="tag mb-4 self-start text-accent">Most popular</small>}
            <h3 className="font-display text-3xl">{p.name}</h3>
            <p className={`mt-2 min-h-[3.5rem] ${p.highlight ? "text-white/75" : "text-charcoal"}`}>{p.blurb}</p>
            <p className="mt-6 font-display text-6xl tracking-tight">${p.price}<span className={`text-lg ${p.highlight ? "text-white/60" : "text-grey"}`}>{p.price ? " / month" : ""}</span></p>
            <ul className="mt-7 flex-1 space-y-3 text-[0.98rem]">{p.features.map((f) => <li key={f} className="flex gap-3"><span className={p.highlight ? "text-accent" : "text-indigo"}>✓</span>{f}</li>)}</ul>
            <Link href={p.id === "free" ? "/signup" : `/signup?plan=${p.id}`} className={`btn mt-8 justify-center ${p.highlight ? "btn-accent" : "btn-dark"}`}>{p.id === "free" ? "Start free" : `Choose ${p.name}`}</Link>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-grey">Payments are handled securely by Selar. Your plan is activated after we confirm your payment. Need more projects or a custom rollout? <Link href="/contact-us" className="underline">Contact us</Link>.</p>
    </div></section>
  );
}
