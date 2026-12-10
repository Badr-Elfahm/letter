import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { getViewer } from "@/lib/auth";
import { newId } from "@/lib/password";
import { importWork } from "@/lib/data";

export async function PUT(request: Request, ctx: { params: Promise<{ workId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { workId } = await ctx.params;
  if (!(await importWork(workId))) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => ({}))) as {
    body?: unknown;
    isPublished?: unknown;
    hasSpoilers?: unknown;
  };

  const text = typeof body.body === "string" ? body.body.trim() : "";
  if (text.length === 0) return NextResponse.json({ error: "empty_review" }, { status: 400 });
  if (text.length > 10000) return NextResponse.json({ error: "review_too_long" }, { status: 400 });

  const isPublished = body.isPublished === true;
  const hasSpoilers = body.hasSpoilers === true;

  const review = mutate((db) => {
    const now = new Date().toISOString();
    let row = db.reviews.find(
      (item) => item.userId === viewer.id && item.workId === workId,
    );
    if (!row) {
      row = {
        id: newId(),
        userId: viewer.id,
        workId,
        body: text,
        isPublished,
        hasSpoilers,
        publishedAt: isPublished ? now : null,
        updatedAt: now,
      };
      db.reviews.push(row);
    } else {
      row.body = text;
      row.hasSpoilers = hasSpoilers;
      // Editing an already published review keeps its feed position.
      if (isPublished && !row.publishedAt) row.publishedAt = now;
      if (!isPublished) row.publishedAt = null;
      row.isPublished = isPublished;
      row.updatedAt = now;
    }
    return row;
  });

  return NextResponse.json({ review });
}
