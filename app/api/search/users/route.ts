import { NextResponse } from "next/server";
import { searchUsers } from "@/lib/data";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? "";
  return NextResponse.json({ results: searchUsers(query) });
}
