"use client";

import { useEffect, useState } from "react";
import { createProject, updateProject } from "@/lib/api-client";

type Project = {
  id: string;
  name: string;
  color: string;
  clientName: string;
};

type ProjectsManagerProps = {
  initialProjects: Project[];
};

export function ProjectsManager({ initialProjects }: ProjectsManagerProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [color, setColor] = useState("#0ea5e9");
  const [error, setError] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editClientName, setEditClientName] = useState("");
  const [editColor, setEditColor] = useState("#0ea5e9");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = setTimeout(() => setSuccessMessage(null), 2200);
    return () => clearTimeout(timer);
  }, [successMessage]);

  async function loadProjects() {
    try {
      const response = await fetch("/api/projects");
      const payload = (await response.json()) as { projects: Project[]; message?: string };
      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to load projects");
      }
      setProjects(payload.projects);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to load projects");
    }
  }

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await createProject({ name, clientName, color });
      setName("");
      setClientName("");
      await loadProjects();
      setSuccessMessage("Project created.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to create project");
    }
  };

  const startEdit = (project: Project) => {
    setEditingProjectId(project.id);
    setEditName(project.name);
    setEditClientName(project.clientName);
    setEditColor(project.color);
    setError(null);
  };

  const handleEditSave = async () => {
    if (!editingProjectId) {
      return;
    }
    setError(null);
    try {
      await updateProject({
        id: editingProjectId,
        name: editName,
        clientName: editClientName,
        color: editColor,
      });
      setEditingProjectId(null);
      await loadProjects();
      setSuccessMessage("Project updated.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to update project");
    }
  };

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">
          Keep project names clear so entries are easy to scan in reports.
        </p>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
          Newest first
        </span>
      </div>
      <form onSubmit={handleCreate} className="grid gap-3 md:grid-cols-4">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="Project name"
        />
        <input
          value={clientName}
          onChange={(event) => setClientName(event.target.value)}
          required
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="Client name"
        />
        <input
          type="color"
          value={color}
          onChange={(event) => setColor(event.target.value)}
          className="h-10 w-full rounded-md border border-slate-300 px-1 py-1"
        />
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Add project
        </button>
      </form>

      {error ? (
        <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {successMessage ? (
        <p className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {successMessage}
        </p>
      ) : null}

      <ul className="space-y-2">
        {projects.map((project) => (
          <li
            key={project.id}
            className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              <div>
                {editingProjectId === project.id ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-sm"
                    />
                    <input
                      value={editClientName}
                      onChange={(event) => setEditClientName(event.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-sm"
                    />
                    <input
                      type="color"
                      value={editColor}
                      onChange={(event) => setEditColor(event.target.value)}
                      className="h-8 w-10 rounded border border-slate-300 p-1"
                    />
                  </div>
                ) : (
                  <>
                    <p className="font-medium">{project.name}</p>
                    <p className="text-sm text-slate-500">{project.clientName}</p>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {editingProjectId === project.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleEditSave()}
                    className="rounded bg-slate-900 px-2 py-1 text-xs text-white transition hover:bg-slate-800"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProjectId(null)}
                    className="rounded border border-slate-300 px-2 py-1 text-xs"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => startEdit(project)}
                  className="rounded border border-slate-300 px-2 py-1 text-xs transition hover:bg-slate-50"
                >
                  Edit
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {projects.length === 0 ? (
        <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-500">
          No projects yet. Create your first project using the form above.
        </p>
      ) : null}
    </section>
  );
}
