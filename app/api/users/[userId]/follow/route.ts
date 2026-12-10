import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { getViewer } from "@/lib/auth";

async function target(ctx: { params: Promise<{ userId: string }> }) {
  return (await ctx.params).userId;
}

export async function PUT(_request: Request, ctx: { params: Promise<{ userId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const userId = await target(ctx);
  if (userId === viewer.id) return NextResponse.json({ error: "cannot_follow_self" }, { status: 400 });

  const follow = mutate((db) => {
    if (!db.profiles.some((profile) => profile.id === userId)) return null;
    const existing = db.follows.find(
      (item) => item.followerId === viewer.id && item.followingId === userId,
    );
    if (existing) return { followingId: userId, created: false };
    db.follows.push({
      followerId: viewer.id,
      followingId: userId,
      createdAt: new Date().toISOString(),
    });
    return { followingId: userId, created: true };
  });

  if (!follow) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json(follow);
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ userId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const userId = await target(ctx);
  mutate((db) => {
    db.follows = db.follows.filter(
      (item) => !(item.followerId === viewer.id && item.followingId === userId),
    );
  });
  return NextResponse.json({ followingId: userId, following: false });
}
