import type { Work, WorkType } from "./types";

const BASE = "https://api.themoviedb.org/3";
const TIMEOUT_MS = 7000;
const SOURCE = "TMDB";

type TmdbMedia = "movie" | "tv";

interface TmdbItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
}

interface TmdbSearchResponse {
  results?: TmdbItem[];
}

export interface SourceFailure {
  source: string;
  message: string;
}

/** The workspace key. TMDB accepts a v3 API key or a v4 read token. */
function credentials(): { apiKey: string | null; token: string | null } {
  const apiKey = process.env.TMDB_API_KEY?.trim();
  const token = process.env.TMDB_ACCESS_TOKEN?.trim();
  return { apiKey: apiKey || null, token: token || null };
}

export function tmdbConfigured(): boolean {
  const { apiKey, token } = credentials();
  return Boolean(apiKey || token);
}

class TmdbError extends Error {
  constructor(readonly kind: "missing_key" | "unauthorized" | "timeout" | "network" | "http") {
    super(kind);
  }
}

function failureMessage(error: unknown): string {
  if (error instanceof TmdbError) {
    if (error.kind === "missing_key") {
      return "لا يوجد مفتاح في متغير البيئة TMDB_API_KEY.";
    }
    if (error.kind === "unauthorized") return "رفض الخادم المفتاح (401). تحقق من المفتاح.";
    if (error.kind === "timeout") return "انتهت مهلة الاتصال.";
  }
  return "تعذّر الوصول إلى الخادم.";
}

async function request<T>(path: string, params: Record<string, string>): Promise<T> {
  const { apiKey, token } = credentials();
  if (!apiKey && !token) throw new TmdbError("missing_key");

  const url = new URL(`${BASE}${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  if (apiKey) url.searchParams.set("api_key", apiKey);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        accept: "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const name = (error as { name?: string }).name;
    throw new TmdbError(name === "TimeoutError" ? "timeout" : "network");
  }

  if (response.status === 401) throw new TmdbError("unauthorized");
  if (!response.ok) throw new TmdbError("http");

  return (await response.json()) as T;
}

export function workIdFor(source: string, media: TmdbMedia, externalId: string | number): string {
  if (source !== "tmdb") return "";
  return media === "movie" ? `tmdb_${externalId}` : `tmdb_tv_${externalId}`;
}

/** Read a TMDB work id: `tmdb_603` (film) or `tmdb_tv_1399` (series). */
export function parseWorkId(workId: string): { media: TmdbMedia; externalId: string } | null {
  const match = /^tmdb_(tv_)?(\d+)$/.exec(workId);
  if (!match) return null;
  return { media: match[1] ? "tv" : "movie", externalId: match[2] };
}

function toWork(media: TmdbMedia, item: TmdbItem): Work {
  const originalTitle = (media === "movie" ? item.original_title : item.original_name)?.trim();
  const localized = (media === "movie" ? item.title : item.name)?.trim();
  const date = media === "movie" ? item.release_date : item.first_air_date;
  const year = date ? Number(date.slice(0, 4)) : NaN;

  return {
    id: workIdFor("tmdb", media, item.id),
    type: media,
    source: "tmdb",
    externalId: String(item.id),
    title: localized || originalTitle || "بلا عنوان",
    originalTitle: originalTitle || null,
    year: Number.isFinite(year) ? year : null,
    overview: item.overview?.trim() || null,
  };
}

async function searchOne(media: TmdbMedia, query: string): Promise<Work[]> {
  const run = async (language: string) =>
    request<TmdbSearchResponse>(`/search/${media}`, {
      query,
      language,
      include_adult: "false",
      page: "1",
    });

  let data = await run("ar-SA");
  // A name written in Latin letters may not match an Arabic catalog. Try English too.
  if ((data.results?.length ?? 0) === 0 && /[a-z]/i.test(query)) {
    data = await run("en-US");
  }

  return (data.results ?? []).map((item) => toWork(media, item));
}

export async function searchTmdb(
  query: string,
  type: WorkType | "all",
): Promise<{ results: Work[]; failures: SourceFailure[] }> {
  const term = query.trim();
  if (!term) return { results: [], failures: [] };

  const media: TmdbMedia[] =
    type === "movie" ? ["movie"] : type === "tv" ? ["tv"] : type === "all" ? ["movie", "tv"] : [];

  if (media.length === 0) return { results: [], failures: [] };

  if (!tmdbConfigured()) {
    return {
      results: [],
      failures: [{ source: SOURCE, message: failureMessage(new TmdbError("missing_key")) }],
    };
  }

  const settled = await Promise.allSettled(media.map((item) => searchOne(item, term)));
  const results: Work[] = [];
  const messages = new Set<string>();

  for (const outcome of settled) {
    if (outcome.status === "fulfilled") {
      results.push(...outcome.value);
    } else {
      messages.add(failureMessage(outcome.reason));
    }
  }

  return {
    results,
    failures: [...messages].map((message) => ({ source: SOURCE, message })),
  };
}

/** Details for one work, used as a page preview before it is saved. */
export async function fetchTmdbWork(workId: string): Promise<Work | null> {
  const parsed = parseWorkId(workId);
  if (!parsed || !tmdbConfigured()) return null;

  try {
    const data = await request<TmdbItem>(`/${parsed.media}/${parsed.externalId}`, {
      language: "ar-SA",
    });
    const work = toWork(parsed.media, data);
    return work.title === "بلا عنوان" ? null : work;
  } catch {
    return null;
  }
}
