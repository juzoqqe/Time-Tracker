import { NextResponse } from "next/server";
import { deleteTimeEntry, updateTimeEntry } from "@/server/repositories/time-tracker-repository";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      taskName?: string;
      projectId?: string;
      durationHHMM?: string;
    };

    if (!body.taskName || !body.projectId || !body.durationHHMM) {
      return NextResponse.json(
        { message: "taskName, projectId and durationHHMM are required" },
        { status: 400 },
      );
    }

    const entry = await updateTimeEntry(id, {
      taskName: body.taskName,
      projectId: body.projectId,
      durationHHMM: body.durationHHMM,
    });

    return NextResponse.json({ entry });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    await deleteTimeEntry(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}
