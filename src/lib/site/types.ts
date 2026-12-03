import type { MockKind } from "@/components/Mock";

export type Cta = { label: string; href: string; variant?: "accent" | "dark" | "outline" };
export type IconName = "chart" | "calendar" | "people" | "shield" | "doc" | "helmet" | "search" | "target" | "cart" | "building" | "bolt" | "layers" | "camera" | "clock" | "handshake" | "wrench";

export type Section =
  | { t: "hero"; variant: "home" | "product" | "solutions" | "about" | "form"; tag?: string; title: string; sub?: string; body?: string; ctas?: Cta[]; crumbs?: { label: string; href?: string }[]; mock?: MockKind }
  | { t: "strip"; tag: string; strong: string; text: string; href: string; label: string }
  | { t: "logos"; items: string[]; title?: string }
  | { t: "heading"; text: string; level?: 2 | 3; size?: "lg" | "md"; align?: "center" | "left"; sub?: string }
  | { t: "textMedia"; tag?: string; title: string; level?: 2 | 3; body: string[]; cta?: Cta; mock: MockKind; reverse?: boolean; ratio?: "40-60" | "50-50" }
  | { t: "feedback"; items: { quote: string; who: string; mock: MockKind }[]; note?: string }
  | { t: "quote"; quote: string; who: string }
  | { t: "featuresColumns"; title: string; groups: { label: string; items: { icon: IconName; title: string; body: string }[] }[] }
  | { t: "audience"; items: { title: string; body: string; href: string }[] }
  | { t: "platformCards"; items: { title: string; body: string; href: string; seed: number }[] }
  | { t: "featuresVertical"; title?: string; items: { kicker?: string; title: string; body: string; icon?: IconName; link?: Cta }[] }
  | { t: "tabs"; title: string; items: { title: string; body: string; cta?: Cta; mock: MockKind }[] }
  | { t: "featuresCards"; items: { title: string; body: string; mock: MockKind }[] }
  | { t: "stats"; title?: string; items: { value: string; label: string }[]; dark?: boolean; note?: string }
  | { t: "faq"; title: string; items: { q: string; a: string }[] }
  | { t: "security"; title: string; body: string; badges: string[] }
  | { t: "related"; title?: string; items: string[] } // resource slugs
  | { t: "cta"; title?: string; cta?: Cta }
  | { t: "form"; kind: "demo" | "contact" | "newsletter"; title: string; body?: string }
  | { t: "pricing" }
  | { t: "cards"; items: { tag: string; title: string; body: string; href: string; seed: number }[] }
  | { t: "prose"; blocks: { h?: string; p: string[] }[] }
  | { t: "principles"; title: string; items: { title: string; body: string }[] };

export type PageDef = { path: string; title: string; description: string; sections: Section[] };

export type Resource = {
  slug: string; kind: "blog" | "whitepaper" | "webinar" | "scenario" | "news" | "report";
  category: string; title: string; excerpt: string; body: string[]; seed: number; date: string;
};
