import { NextResponse } from "next/server";
import {
  getActiveEntry,
  getProjects,
  getTaskNameSuggestions,
  getTodayEntries,
} from "@/server/repositories/time-tracker-repository";

export async function GET() {
  try {
    const [projects, taskNames, todayEntries, activeEntry] = await Promise.all([
      getProjects(),
      getTaskNameSuggestions(),
      getTodayEntries(),
      getActiveEntry(),
    ]);

    return NextResponse.json({ projects, taskNames, todayEntries, activeEntry });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
