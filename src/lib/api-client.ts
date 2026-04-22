type ApiProject = {
  id: string;
  name: string;
  color: string;
  clientName: string;
};

type ApiTimeEntry = {
  id: string;
  taskName: string;
  projectId: string;
  startedAt: string;
  endedAt: string | null;
  durationMinutes: number;
  project: ApiProject;
};

type ReportResponse = {
  period: "day" | "week" | "month";
  range: { start: string; end: string };
  rows: Array<{ projectName: string; seconds: number }>;
  totalSeconds: number;
};

type BootstrapResponse = {
  projects: ApiProject[];
  taskNames: string[];
  todayEntries: ApiTimeEntry[];
  activeEntry: ApiTimeEntry | null;
};

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getBootstrapData() {
  const response = await fetch("/api/bootstrap");
  return parseJson<BootstrapResponse>(response);
}

export async function startEntry(input: { taskName: string; projectId: string }) {
  const response = await fetch("/api/time-entries/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseJson<{ entry: ApiTimeEntry }>(response);
}

export async function stopEntry(entryId: string) {
  const response = await fetch("/api/time-entries/stop", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entryId }),
  });
  return parseJson<{ entry: ApiTimeEntry }>(response);
}

export async function createProject(input: {
  name: string;
  clientName: string;
  color: string;
}) {
  const response = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseJson<{ project: ApiProject }>(response);
}

export async function updateProject(input: {
  id: string;
  name: string;
  clientName: string;
  color: string;
}) {
  const response = await fetch("/api/projects", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseJson<{ project: ApiProject }>(response);
}

export async function updateEntry(
  entryId: string,
  input: { taskName: string; projectId: string; durationHHMM: string },
) {
  const response = await fetch(`/api/time-entries/${entryId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseJson<{ entry: ApiTimeEntry }>(response);
}

export async function deleteEntry(entryId: string) {
  const response = await fetch(`/api/time-entries/${entryId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? `HTTP ${response.status}`);
  }
}

export async function getReport(period: "day" | "week" | "month") {
  const response = await fetch(`/api/reports?period=${period}`);
  return parseJson<ReportResponse>(response);
}
