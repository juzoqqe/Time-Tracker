import { AppShell } from "@/components/app-shell";
import { ProjectsManager } from "@/components/projects-manager";
import { getProjects } from "@/server/repositories/time-tracker-repository";

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <AppShell title="Projects" description="Manage real projects stored in SQLite.">
      <ProjectsManager initialProjects={projects} />
    </AppShell>
  );
}
