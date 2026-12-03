import type { Metadata } from "next";
import { ActionForm, Card } from "@/components/app/ui";
import { createProject } from "../../actions";

export const metadata: Metadata = { title: "New project" };

export default function NewProject() {
  return (
    <div className="max-w-[640px]">
      <h1 className="h-lg mb-6">New project</h1>
      <Card>
        <ActionForm action={createProject} submit="Create project">
          <div><label className="label" htmlFor="name">Project name</label><input id="name" name="name" required maxLength={160} className="field" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="location">Location</label><input id="location" name="location" className="field" /></div>
            <div><label className="label" htmlFor="project_type">Project type</label>
              <select id="project_type" name="project_type" className="field" defaultValue="commercial">
                {["commercial", "data-center", "industrial", "healthcare", "multifamily", "education", "airport", "other"].map((t) => <option key={t} value={t}>{t.replace("-", " ")}</option>)}
              </select></div>
            <div><label className="label" htmlFor="planned_start">Planned start</label><input id="planned_start" name="planned_start" type="date" className="field" /></div>
            <div><label className="label" htmlFor="planned_end">Planned finish</label><input id="planned_end" name="planned_end" type="date" className="field" /></div>
          </div>
          <div><label className="label" htmlFor="description">Notes</label><textarea id="description" name="description" rows={3} className="field" /></div>
        </ActionForm>
      </Card>
    </div>
  );
}
