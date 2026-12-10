import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { getFeed } from "@/lib/data";

export async function GET(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor");
  const page = getFeed({ viewerId: viewer.id, cursor });
  return NextResponse.json(page);
}
