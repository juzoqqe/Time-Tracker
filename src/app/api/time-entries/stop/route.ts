import { NextResponse } from "next/server";
import { stopTimeEntry } from "@/server/repositories/time-tracker-repository";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { entryId?: string };
    if (!body.entryId) {
      return NextResponse.json({ message: "entryId is required" }, { status: 400 });
    }

    const entry = await stopTimeEntry(body.entryId);
    return NextResponse.json({ entry });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}
