"use client";

import { useEffect, useState } from "react";
import { deleteEntry, getBootstrapData, startEntry, stopEntry, updateEntry } from "@/lib/api-client";

type Project = {
  id: string;
  name: string;
  color: string;
  clientName: string;
};

type TimeEntry = {
  id: string;
  taskName: string;
  projectId: string;
  startedAt: string;
  endedAt: string | null;
  durationMinutes: number;
  project: Project;
};

function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  return `${hours.toString().padStart(2, "0")}:${restMinutes
    .toString()
    .padStart(2, "0")}`;
}

function formatDurationFromSeconds(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function getEntryDurationSeconds(entry: TimeEntry) {
  if (!entry.endedAt) {
    return 0;
  }
  return Math.max(
    0,
    Math.floor((new Date(entry.endedAt).getTime() - new Date(entry.startedAt).getTime()) / 1000),
  );
}

function formatDurationLabel(entry: TimeEntry) {
  const seconds = getEntryDurationSeconds(entry);
  const minuteValue = Math.floor(seconds / 60);
  const minuteWord = minuteValue === 1 ? "min" : "mins";
  return `${formatDurationFromSeconds(seconds)} (${minuteValue} ${minuteWord})`;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString();
}

export function TrackerWidget() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [taskSuggestions, setTaskSuggestions] = useState<string[]>([]);
  const [todayEntries, setTodayEntries] = useState<TimeEntry[]>([]);
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
  const [taskName, setTaskName] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editTaskName, setEditTaskName] = useState("");
  const [editProjectId, setEditProjectId] = useState("");
  const [editDuration, setEditDuration] = useState("00:00");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = setTimeout(() => setSuccessMessage(null), 2200);
    return () => clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    async function loadBootstrap() {
      try {
        const data = await getBootstrapData();
        setProjects(data.projects);
        setTaskSuggestions(data.taskNames);
        setTodayEntries(data.todayEntries);
        setActiveEntry(data.activeEntry);

        if (data.projects.length > 0) {
          setSelectedProjectId(data.projects[0].id);
        }

        if (data.activeEntry) {
          setTaskName(data.activeEntry.taskName);
          setSelectedProjectId(data.activeEntry.projectId);
          setSeconds(
            Math.max(
              0,
              Math.floor((Date.now() - new Date(data.activeEntry.startedAt).getTime()) / 1000),
            ),
          );
        }
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Failed to load data");
      } finally {
        setIsLoading(false);
      }
    }

    void loadBootstrap();
  }, []);

  useEffect(() => {
    if (!activeEntry) {
      return;
    }

    const timer = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [activeEntry]);

  const activeTime = new Date(seconds * 1000).toISOString().slice(11, 19);

  const groupedEntries = todayEntries.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.projectId] = (acc[entry.projectId] ?? 0) + getEntryDurationSeconds(entry);
    return acc;
  }, {});

  const handleStart = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await startEntry({ taskName, projectId: selectedProjectId });
      setActiveEntry(response.entry);
      setSeconds(0);
      setSuccessMessage("Timer started.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to start timer");
    } finally {
      setIsSubmitting(false);
    }
  };

  const loadBootstrapData = async () => {
    const data = await getBootstrapData();
    setProjects(data.projects);
    setTaskSuggestions(data.taskNames);
    setTodayEntries(data.todayEntries);
    setActiveEntry(data.activeEntry);
    if (!activeEntry && data.projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(data.projects[0].id);
    }
  };

  const handleStop = async () => {
    if (!activeEntry) {
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await stopEntry(activeEntry.id);
      const data = await getBootstrapData();
      setTaskSuggestions(data.taskNames);
      setTodayEntries(data.todayEntries);
      setActiveEntry(null);
      setSeconds(0);
      setSuccessMessage("Entry saved.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to stop timer");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (entry: TimeEntry) => {
    setEditingEntryId(entry.id);
    setEditTaskName(entry.taskName);
    setEditProjectId(entry.projectId);
    setEditDuration(formatMinutes(entry.durationMinutes));
    setError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingEntryId) {
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await updateEntry(editingEntryId, {
        taskName: editTaskName,
        projectId: editProjectId,
        durationHHMM: editDuration,
      });
      setEditingEntryId(null);
      await loadBootstrapData();
      setSuccessMessage("Entry updated.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to update entry");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!window.confirm("Delete this entry? This action cannot be undone.")) {
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await deleteEntry(entryId);
      await loadBootstrapData();
      setSuccessMessage("Entry deleted.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to delete entry");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        Loading tracker...
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {error ? (
        <section className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </section>
      ) : null}
      {successMessage ? (
        <section className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">
          {successMessage}
        </section>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-700">Active timer</p>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              activeEntry ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
            }`}
          >
            {activeEntry ? "Running" : "Stopped"}
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-3xl font-semibold">{activeTime}</p>
            <p className="text-sm text-slate-500">
              {activeEntry ? activeEntry.taskName : "No active task"} /{" "}
              {projects.find((project) => project.id === selectedProjectId)?.name}
            </p>
            {activeEntry ? (
              <p className="mt-1 text-xs text-slate-400">
                Started: {formatDateTime(activeEntry.startedAt)}
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleStart()}
              disabled={
                isSubmitting || !!activeEntry || !selectedProjectId || taskName.trim().length === 0
              }
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-300"
            >
              Start
            </button>
            <button
              type="button"
              onClick={() => void handleStop()}
              disabled={isSubmitting || !activeEntry}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Stop
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Task name</span>
          <input
            list="task-suggestions"
            value={taskName}
            onChange={(event) => setTaskName(event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
            placeholder="Type task title..."
          />
          <datalist id="task-suggestions">
            {taskSuggestions.map((task) => (
              <option key={task} value={task} />
            ))}
          </datalist>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Project</span>
          <select
            value={selectedProjectId}
            onChange={(event) => setSelectedProjectId(event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name} ({project.clientName})
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col justify-end">
          <p className="rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500">
            Tip: click Start to begin tracking and Stop to save the entry.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Today entries</h3>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              Newest first
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              Duration: HH:MM:SS
            </span>
          </div>
        </div>
        <ul className="mt-4 space-y-2">
          {todayEntries.map((entry) => {
            return (
              <li
                key={entry.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
              >
                <div>
                  {editingEntryId === entry.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        value={editTaskName}
                        onChange={(event) => setEditTaskName(event.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-sm"
                      />
                      <select
                        value={editProjectId}
                        onChange={(event) => setEditProjectId(event.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-sm"
                      >
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                      <input
                        value={editDuration}
                        onChange={(event) => setEditDuration(event.target.value)}
                        placeholder="HH:MM"
                        className="w-24 rounded border border-slate-300 px-2 py-1 text-sm"
                      />
                    </div>
                  ) : (
                    <>
                      <p className="font-medium">{entry.taskName}</p>
                      <p className="text-sm text-slate-500">{entry.project.name}</p>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700">
                    {formatDurationLabel(entry)}
                  </span>
                  {editingEntryId === entry.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleSaveEdit()}
                        className="rounded bg-slate-900 px-2 py-1 text-xs text-white disabled:cursor-not-allowed disabled:bg-slate-400"
                        disabled={isSubmitting}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEntryId(null)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs disabled:cursor-not-allowed"
                        disabled={isSubmitting}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs disabled:cursor-not-allowed"
                        disabled={isSubmitting}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteEntry(entry.id)}
                        className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={isSubmitting}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {todayEntries.length === 0 ? (
          <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-500">
            No finished entries yet for today. Start and stop your first timer to see it here.
          </p>
        ) : null}

        <div className="mt-5 border-t border-slate-200 pt-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Grouped by project
          </h4>
          <ul className="mt-2 space-y-1 text-sm">
            {Object.entries(groupedEntries).map(([projectId, totalSeconds]) => (
              <li key={projectId} className="flex justify-between">
                <span>{projects.find((project) => project.id === projectId)?.name}</span>
                <span className="font-mono">{formatDurationFromSeconds(totalSeconds)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
