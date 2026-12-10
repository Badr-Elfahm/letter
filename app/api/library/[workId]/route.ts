import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { getViewer } from "@/lib/auth";
import { newId } from "@/lib/password";
import { importWork } from "@/lib/data";
import type { WorkStatus } from "@/lib/types";

const STATUSES: WorkStatus[] = ["planned", "in_progress", "completed", "dropped"];

export async function PATCH(request: Request, ctx: { params: Promise<{ workId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { workId } = await ctx.params;
  // First save also stores a TMDB work in the local catalog.
  if (!(await importWork(workId))) {
    return NextResponse.json({ error: "work_not_found" }, { status: 404 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    status?: unknown;
    rating?: unknown;
    ratingPublic?: unknown;
  };

  if (body.status !== undefined && !STATUSES.includes(body.status as WorkStatus)) {
    return NextResponse.json({ error: "invalid_status" }, { status: 400 });
  }

  let rating: number | null | undefined;
  if (body.rating !== undefined) {
    if (body.rating === null) {
      rating = null;
    } else {
      const value = Number(body.rating);
      if (!Number.isInteger(value) || value < 1 || value > 10) {
        return NextResponse.json({ error: "invalid_rating" }, { status: 400 });
      }
      rating = value;
    }
  }

  const entry = mutate((db) => {
    const now = new Date().toISOString();
    let row = db.libraryEntries.find(
      (item) => item.userId === viewer.id && item.workId === workId,
    );
    if (!row) {
      row = {
        id: newId(),
        userId: viewer.id,
        workId,
        status: "planned",
        rating: null,
        ratingPublic: false,
        createdAt: now,
        updatedAt: now,
      };
      db.libraryEntries.push(row);
    }
    if (body.status !== undefined) row.status = body.status as WorkStatus;
    if (rating !== undefined) row.rating = rating;
    if (typeof body.ratingPublic === "boolean") row.ratingPublic = body.ratingPublic;
    row.updatedAt = now;
    return row;
  });

  return NextResponse.json({ entry });
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ workId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { workId } = await ctx.params;
  mutate((db) => {
    db.libraryEntries = db.libraryEntries.filter(
      (item) => !(item.userId === viewer.id && item.workId === workId),
    );
  });
  return NextResponse.json({ ok: true });
}
