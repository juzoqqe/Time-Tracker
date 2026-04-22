import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getProjects, updateProject } from "@/server/repositories/time-tracker-repository";

export async function GET() {
  try {
    const projects = await getProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      clientName?: string;
      color?: string;
    };

    if (!body.name || !body.clientName || !body.color) {
      return NextResponse.json(
        { message: "name, clientName and color are required" },
        { status: 400 },
      );
    }

    const project = await prisma.project.create({
      data: { name: body.name.trim(), clientName: body.clientName.trim(), color: body.color },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      clientName?: string;
      color?: string;
    };
    if (!body.id || !body.name || !body.clientName || !body.color) {
      return NextResponse.json(
        { message: "id, name, clientName and color are required" },
        { status: 400 },
      );
    }

    const project = await updateProject(body.id, {
      name: body.name,
      clientName: body.clientName,
      color: body.color,
    });
    return NextResponse.json({ project });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}
