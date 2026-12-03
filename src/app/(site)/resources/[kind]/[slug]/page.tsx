import { notFound } from "next/navigation";
import { ResourcePage, resourceMeta } from "@/components/ResourcePage";
import { RESOURCES } from "@/lib/site/resources";

type Props = { params: Promise<{ kind: string; slug: string }> };
export const generateStaticParams = () => RESOURCES.filter((r) => r.kind === "whitepaper" || r.kind === "webinar").map((r) => ({ kind: r.kind, slug: r.slug }));
export async function generateMetadata({ params }: Props) { return resourceMeta((await params).slug); }
export default async function Page({ params }: Props) {
  const { kind, slug } = await params;
  if (kind !== "whitepaper" && kind !== "webinar") notFound();
  return <ResourcePage slug={slug} kinds={[kind]} />;
}
