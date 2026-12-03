import { ResourcePage, resourceMeta } from "@/components/ResourcePage";
import { RESOURCES } from "@/lib/site/resources";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => RESOURCES.filter((r) => r.kind === "scenario").map((r) => ({ slug: r.slug }));
export async function generateMetadata({ params }: Props) { return resourceMeta((await params).slug); }
export default async function Page({ params }: Props) { return <ResourcePage slug={(await params).slug} kinds={["scenario"]} />; }
