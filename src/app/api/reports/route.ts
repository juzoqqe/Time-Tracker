import { NextResponse } from "next/server";
import { getReportByPeriod } from "@/server/repositories/time-tracker-repository";

function parsePeriod(raw: string | null): "day" | "week" | "month" {
  if (raw === "week" || raw === "month") {
    return raw;
  }
  return "day";
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const period = parsePeriod(url.searchParams.get("period"));
    const report = await getReportByPeriod(period);
    return NextResponse.json(report);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
