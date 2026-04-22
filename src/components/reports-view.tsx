"use client";

import { useEffect, useState } from "react";
import { getReport } from "@/lib/api-client";

type Period = "day" | "week" | "month";

type ReportData = {
  period: Period;
  range: { start: string; end: string };
  rows: Array<{ projectName: string; seconds: number }>;
  totalSeconds: number;
};

function formatDuration(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const restSeconds = safeSeconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${restSeconds.toString().padStart(2, "0")}`;
}

export function ReportsView() {
  const [period, setPeriod] = useState<Period>("day");
  const [report, setReport] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReport() {
      try {
        setError(null);
        const data = await getReport(period);
        setReport(data);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Failed to load report");
      }
    }
    void loadReport();
  }, [period]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["day", "week", "month"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setPeriod(value)}
              className={`rounded-md border px-3 py-1.5 text-sm ${
                period === value
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 text-slate-700"
              }`}
            >
              {value[0].toUpperCase()}
              {value.slice(1)}
            </button>
          ))}
        </div>
        <a
          href={`/api/reports/csv?period=${period}`}
          className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          Export CSV
        </a>
      </div>

      {error ? (
        <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {report ? (
        <>
          <p className="mb-3 text-sm text-slate-500">
            {new Date(report.range.start).toLocaleDateString()} -{" "}
            {new Date(report.range.end).toLocaleDateString()}
          </p>
          {report.rows.length === 0 ? (
            <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-500">
              No data for this period yet.
            </p>
          ) : null}
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-left">
                <tr>
                  <th className="px-3 py-2">Project</th>
                  <th className="px-3 py-2">Total time</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row) => (
                  <tr key={row.projectName} className="border-t border-slate-200">
                    <td className="px-3 py-2">{row.projectName}</td>
                    <td className="px-3 py-2 font-mono">{formatDuration(row.seconds)}</td>
                  </tr>
                ))}
                <tr className="border-t border-slate-300 bg-slate-50 font-semibold">
                  <td className="px-3 py-2">TOTAL</td>
                  <td className="px-3 py-2 font-mono">{formatDuration(report.totalSeconds)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-sm text-slate-600">Loading report...</p>
      )}
    </section>
  );
}
