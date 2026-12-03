import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PAGES, pageByPath } from "@/lib/site/pages";
import { RenderSection } from "@/components/Sections";

type Props = { params: Promise<{ slug?: string[] }> };
const toPath = (slug?: string[]) => "/" + (slug?.join("/") ?? "");

export function generateStaticParams() {
  return PAGES.map((p) => ({ slug: p.path === "/" ? [] : p.path.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageByPath(toPath((await params).slug));
  if (!page) return {};
  return { title: page.path === "/" ? undefined : page.title, description: page.description, ...(page.path === "/" ? { title: { absolute: "ProgressProof: construction progress intelligence" } } : {}) };
}

export default async function Page({ params }: Props) {
  const page = pageByPath(toPath((await params).slug));
  if (!page) notFound();
  return <>{page.sections.map((s, i) => <RenderSection key={i} s={s} />)}</>;
}
