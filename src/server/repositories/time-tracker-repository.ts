import { prisma } from "@/server/db/prisma";

const starterProjects = [
  { name: "ACME Dashboard", color: "#2563eb", clientName: "ACME" },
  { name: "Landing Redesign", color: "#16a34a", clientName: "BrightCo" },
  { name: "Internal CRM", color: "#9333ea", clientName: "Inhouse" },
];

function getDayRange(date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function getPeriodRange(period: "day" | "week" | "month", date = new Date()) {
  const start = new Date(date);
  const end = new Date(date);

  if (period === "day") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (period === "week") {
    const day = start.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);
    end.setTime(start.getTime());
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  end.setMonth(end.getMonth() + 1, 0);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function parseDurationToMinutes(durationHHMM: string) {
  const [hoursRaw, minutesRaw] = durationHHMM.split(":");
  const hours = Number(hoursRaw);
  const minutes = Number(minutesRaw);
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error("Duration must be in HH:MM format");
  }

  return hours * 60 + minutes;
}

export async function ensureStarterProjects() {
  const projectCount = await prisma.project.count();
  if (projectCount > 0) {
    return;
  }

  await prisma.project.createMany({ data: starterProjects });
}

export async function getProjects() {
  await ensureStarterProjects();
  return prisma.project.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getTaskNameSuggestions() {
  const names = await prisma.taskName.findMany({
    orderBy: { updatedAt: "desc" },
    take: 20,
  });
  return names.map((item) => item.name);
}

export async function getTodayEntries() {
  const { start, end } = getDayRange();
  return prisma.timeEntry.findMany({
    where: { startedAt: { gte: start, lte: end }, endedAt: { not: null } },
    include: { project: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getActiveEntry() {
  return prisma.timeEntry.findFirst({
    where: { endedAt: null },
    include: { project: true },
    orderBy: { startedAt: "desc" },
  });
}

export async function startTimeEntry(input: { taskName: string; projectId: string }) {
  const taskName = input.taskName.trim();
  if (!taskName) {
    throw new Error("Task name is required");
  }

  const active = await getActiveEntry();
  if (active) {
    throw new Error("Stop current timer before starting another one");
  }

  await prisma.taskName.upsert({
    where: { name: taskName },
    update: { updatedAt: new Date() },
    create: { name: taskName },
  });

  return prisma.timeEntry.create({
    data: {
      taskName,
      projectId: input.projectId,
      startedAt: new Date(),
      durationMinutes: 0,
    },
    include: { project: true },
  });
}

export async function stopTimeEntry(entryId: string) {
  const entry = await prisma.timeEntry.findUnique({ where: { id: entryId } });
  if (!entry) {
    throw new Error("Active entry not found");
  }

  if (entry.endedAt) {
    return entry;
  }

  const endedAt = new Date();
  const durationMs = Math.max(0, endedAt.getTime() - entry.startedAt.getTime());
  const durationMinutes = Math.floor(durationMs / 60000);

  return prisma.timeEntry.update({
    where: { id: entryId },
    data: { endedAt, durationMinutes },
    include: { project: true },
  });
}

export async function updateTimeEntry(
  entryId: string,
  input: { taskName: string; projectId: string; durationHHMM: string },
) {
  const entry = await prisma.timeEntry.findUnique({ where: { id: entryId } });
  if (!entry) {
    throw new Error("Entry not found");
  }
  if (!entry.endedAt) {
    throw new Error("Active entry cannot be edited before stopping");
  }

  const taskName = input.taskName.trim();
  if (!taskName) {
    throw new Error("Task name is required");
  }

  const durationMinutes = parseDurationToMinutes(input.durationHHMM);
  const endedAt = new Date(entry.startedAt.getTime() + durationMinutes * 60000);

  await prisma.taskName.upsert({
    where: { name: taskName },
    update: { updatedAt: new Date() },
    create: { name: taskName },
  });

  return prisma.timeEntry.update({
    where: { id: entryId },
    data: {
      taskName,
      projectId: input.projectId,
      durationMinutes,
      endedAt,
    },
    include: { project: true },
  });
}

export async function deleteTimeEntry(entryId: string) {
  const entry = await prisma.timeEntry.findUnique({ where: { id: entryId } });
  if (!entry) {
    throw new Error("Entry not found");
  }
  if (!entry.endedAt) {
    throw new Error("Active entry cannot be deleted before stopping");
  }
  await prisma.timeEntry.delete({ where: { id: entryId } });
}

export async function updateProject(
  projectId: string,
  input: { name: string; clientName: string; color: string },
) {
  return prisma.project.update({
    where: { id: projectId },
    data: {
      name: input.name.trim(),
      clientName: input.clientName.trim(),
      color: input.color,
    },
  });
}

export async function getReportByPeriod(period: "day" | "week" | "month") {
  const { start, end } = getPeriodRange(period);
  const entries = await prisma.timeEntry.findMany({
    where: { startedAt: { gte: start, lte: end }, endedAt: { not: null } },
    include: { project: true },
  });

  const grouped = entries.reduce<Record<string, { projectName: string; seconds: number }>>(
    (acc, entry) => {
      if (!acc[entry.projectId]) {
        acc[entry.projectId] = { projectName: entry.project.name, seconds: 0 };
      }
      if (!entry.endedAt) {
        return acc;
      }
      const seconds = Math.max(
        0,
        Math.floor((entry.endedAt.getTime() - entry.startedAt.getTime()) / 1000),
      );
      acc[entry.projectId].seconds += seconds;
      return acc;
    },
    {},
  );

  const rows = Object.values(grouped).sort((a, b) => b.seconds - a.seconds);
  const totalSeconds = rows.reduce((sum, row) => sum + row.seconds, 0);

  return {
    period,
    range: { start: start.toISOString(), end: end.toISOString() },
    rows,
    totalSeconds,
  };
}
