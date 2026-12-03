import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProjectTabs } from "@/components/app/ProjectTabs";
import { ConfirmButton } from "@/components/app/ui";
import { deleteProject } from "../../actions";

export default async function ProjectLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: project } = await supabase.from("pp_projects").select("id,name,location,project_type").eq("id", id).maybeSingle();
  if (!project) notFound();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-sm"><Link href="/app/projects" className="underline">Projects</Link> / {project.name}</p><h1 className="h-lg mt-1">{project.name}</h1>{project.location && <p className="text-charcoal">{project.location}</p>}</div>
        <ConfirmButton label="Delete project" confirm={`Delete “${project.name}” and all its schedule, captures and deviations? This can't be undone.`} onConfirm={() => deleteProject(id)} redirectTo="/app/projects" />
      </div>
      <ProjectTabs id={id} />
      {children}
    </div>
  );
}
