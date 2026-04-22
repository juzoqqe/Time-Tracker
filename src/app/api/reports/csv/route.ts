import { NextResponse } from "next/server";
import { getReportByPeriod } from "@/server/repositories/time-tracker-repository";

function parsePeriod(raw: string | null): "day" | "week" | "month" {
  if (raw === "week" || raw === "month") {
    return raw;
  }
  return "day";
}

function formatDuration(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const restSeconds = safeSeconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${restSeconds.toString().padStart(2, "0")}`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const period = parsePeriod(url.searchParams.get("period"));
  const report = await getReportByPeriod(period);
  const lines = ["Project,Seconds,Duration"];

  for (const row of report.rows) {
    lines.push(
      `"${row.projectName.replaceAll('"', '""')}",${row.seconds},${formatDuration(row.seconds)}`,
    );
  }

  lines.push(`"TOTAL",${report.totalSeconds},${formatDuration(report.totalSeconds)}`);
  const csv = `${lines.join("\n")}\n`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="time-report-${period}.csv"`,
    },
  });
}
