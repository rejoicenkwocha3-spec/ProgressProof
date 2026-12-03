import Link from "next/link";
import { notFound } from "next/navigation";
import { bySlug, KIND_LABEL, RESOURCES } from "@/lib/site/resources";
import { RenderSection } from "./Sections";
import { SiteScene } from "./Mock";
import { LeadForm } from "./LeadForm";
import type { Resource } from "@/lib/site/types";

export function ResourcePage({ slug, kinds }: { slug: string; kinds: Resource["kind"][] }) {
  const r = bySlug(slug);
  if (!r || !kinds.includes(r.kind)) notFound();
  const gated = r.kind === "whitepaper" || r.kind === "webinar";
  const more = RESOURCES.filter((x) => x.kind === r.kind && x.slug !== r.slug).slice(0, 2).map((x) => x.slug);
  return (
    <>
      <section className="section-dark relative overflow-hidden pt-[150px] pb-16">
        <div className="dot-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="container-lg relative max-w-[900px]">
          <small className="tag text-white">{KIND_LABEL[r.kind]}</small>
          <h1 className="h-xl mt-6">{r.title}</h1>
          <p className="mt-5 text-lg text-white/75">{r.excerpt}</p>
          <p className="mt-4 text-sm text-white/50">{new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
      </section>
      <article className="py-14">
        <div className="container-lg max-w-[820px]">
          <div className="relative mb-10 aspect-[16/8] overflow-hidden"><SiteScene seed={r.seed} /></div>
          <div className="space-y-6 text-[1.15rem] leading-relaxed text-charcoal">{r.body.map((p) => <p key={p}>{p}</p>)}</div>
          {gated && (
            <div className="mt-12 border border-line bg-white p-7">
              <h2 className="font-display text-2xl">{r.kind === "webinar" ? "Register your interest" : "Get notified when it's published"}</h2>
              <div className="mt-5"><LeadForm kind="contact" compact /></div>
            </div>
          )}
          <p className="mt-10"><Link href={r.kind === "blog" ? "/blog" : r.kind === "news" ? "/newsroom" : r.kind === "scenario" ? "/case-studies" : "/resources"} className="border-b border-ink pb-0.5">← Back to {KIND_LABEL[r.kind].toLowerCase()}s</Link></p>
        </div>
      </article>
      {more.length > 0 && <RenderSection s={{ t: "related", title: "Keep reading.", items: more }} />}
      <RenderSection s={{ t: "cta" }} />
    </>
  );
}

export function resourceMeta(slug: string) { const r = bySlug(slug); return r ? { title: r.title, description: r.excerpt } : {}; }
