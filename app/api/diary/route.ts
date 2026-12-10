import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { getViewer } from "@/lib/auth";
import { newId } from "@/lib/password";
import { importWork } from "@/lib/data";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as {
    workId?: unknown;
    watchedOn?: unknown;
    isPublic?: unknown;
  };

  const workId = typeof body.workId === "string" ? body.workId : "";
  const watchedOn = typeof body.watchedOn === "string" ? body.watchedOn : "";
  const isPublic = body.isPublic === true;

  if (!(await importWork(workId))) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!DATE.test(watchedOn) || Number.isNaN(new Date(`${watchedOn}T00:00:00Z`).getTime())) {
    return NextResponse.json({ error: "invalid_date" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const entry = mutate((db) => {
    const row = {
      id: newId(),
      userId: viewer.id,
      workId,
      watchedOn,
      isPublic,
      publishedAt: isPublic ? now : null,
      createdAt: now,
    };
    db.diaryEntries.push(row);
    return row;
  });

  return NextResponse.json({ entry }, { status: 201 });
}
