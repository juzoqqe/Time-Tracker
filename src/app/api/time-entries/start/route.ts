import { NextResponse } from "next/server";
import { startTimeEntry } from "@/server/repositories/time-tracker-repository";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { taskName?: string; projectId?: string };
    if (!body.taskName || !body.projectId) {
      return NextResponse.json(
        { message: "taskName and projectId are required" },
        { status: 400 },
      );
    }

    const entry = await startTimeEntry({ taskName: body.taskName, projectId: body.projectId });
    return NextResponse.json({ entry });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}
