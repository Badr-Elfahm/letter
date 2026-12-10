import { NextResponse } from "next/server";
import { searchWorks } from "@/lib/data";
import { searchTmdb } from "@/lib/tmdb";
import type { WorkType } from "@/lib/types";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? "";
  const typeParam = url.searchParams.get("type") ?? "all";
  const types: (WorkType | "all")[] = ["all", "movie", "tv", "game", "book"];
  const type = types.includes(typeParam as WorkType | "all") ? (typeParam as WorkType | "all") : "all";

  const local = searchWorks(query, type);
  const remote = await searchTmdb(query, type);

  const seen = new Set(local.works.map((work) => work.id));
  const results = [...local.works, ...remote.results.filter((work) => !seen.has(work.id))];

  return NextResponse.json({
    results,
    truncated: local.truncated,
    failedSources: remote.failures,
  });
}
