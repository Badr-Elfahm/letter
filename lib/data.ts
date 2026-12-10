import { mutate, readDb } from "./db";
import { fetchTmdbWork } from "./tmdb";
import type {
  DiaryEntry,
  LibraryEntry,
  Profile,
  Review,
  Work,
  WorkStatus,
  WorkType,
} from "./types";

export {
  TYPE_LABELS,
  statusLabel,
  statusOptions,
  ratingText,
  stars,
  formatDate,
  relativeDate,
} from "./labels";

export function byId<T extends { id: string }>(items: T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}

export function getWork(workId: string): Work | null {
  return byId(readDb().works, workId) ?? null;
}

/**
 * A work for display: from the store, or live details from TMDB.
 * The preview is not saved here; saving happens on the first library save.
 */
export async function getWorkOrPreview(workId: string): Promise<Work | null> {
  const stored = getWork(workId);
  if (stored) return stored;
  return fetchTmdbWork(workId);
}

/** Put a TMDB work in the store on first use. Returns null if TMDB cannot supply it. */
export async function importWork(workId: string): Promise<Work | null> {
  const stored = getWork(workId);
  if (stored) return stored;

  const work = await fetchTmdbWork(workId);
  if (!work) return null;

  return mutate((db) => {
    const existing = db.works.find((item) => item.id === work.id);
    if (existing) return existing;
    db.works.push(work);
    return work;
  });
}

export function getProfileByUsername(username: string): Profile | null {
  return (
    readDb().profiles.find((profile) => profile.username.toLowerCase() === username.toLowerCase()) ??
    null
  );
}

export interface WorkSearchResult {
  works: Work[];
  truncated: boolean;
}

export function searchWorks(query: string, type: WorkType | "all"): WorkSearchResult {
  const term = query.trim().toLowerCase();
  if (!term) return { works: [], truncated: false };
  const db = readDb();
  const matches = db.works.filter((work) => {
    if (type !== "all" && work.type !== type) return false;
    const haystack = [work.title, work.originalTitle ?? ""].join(" ").toLowerCase();
    return haystack.includes(term);
  });
  return { works: matches.slice(0, 40), truncated: matches.length > 40 };
}

export function searchUsers(query: string): Profile[] {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  return readDb()
    .profiles.filter(
      (profile) =>
        profile.username.toLowerCase().includes(term) ||
        profile.displayName.toLowerCase().includes(term),
    )
    .slice(0, 30);
}

export function getReviewFor(userId: string, workId: string): Review | null {
  return (
    readDb().reviews.find(
      (review) => review.userId === userId && review.workId === workId,
    ) ?? null
  );
}

export function getLibraryEntry(userId: string, workId: string): LibraryEntry | null {
  return (
    readDb().libraryEntries.find(
      (entry) => entry.userId === userId && entry.workId === workId,
    ) ?? null
  );
}

export interface LibraryFilters {
  type: WorkType | "all";
  status: WorkStatus | "all";
  sort: "updated" | "rating";
}

export interface LibraryRow {
  entry: LibraryEntry;
  work: Work;
}

export function getLibrary(userId: string, filters: LibraryFilters): LibraryRow[] {
  const db = readDb();
  const rows = db.libraryEntries
    .filter((entry) => entry.userId === userId)
    .map((entry) => ({ entry, work: byId(db.works, entry.workId) }))
    .filter((row): row is LibraryRow => Boolean(row.work))
    .filter((row) => filters.type === "all" || row.work.type === filters.type)
    .filter((row) => filters.status === "all" || row.entry.status === filters.status);

  rows.sort((a, b) => {
    if (filters.sort === "rating") {
      if (b.entry.rating === a.entry.rating) {
        return a.entry.updatedAt < b.entry.updatedAt ? 1 : -1;
      }
      return (b.entry.rating ?? -1) - (a.entry.rating ?? -1);
    }
    return a.entry.updatedAt < b.entry.updatedAt ? 1 : -1;
  });

  return rows;
}

export function getRatingSummary(workId: string): { average: number | null; count: number } {
  const db = readDb();
  const rated = db.libraryEntries.filter(
    (entry) => entry.workId === workId && entry.rating !== null && entry.ratingPublic,
  );
  if (rated.length === 0) return { average: null, count: 0 };
  const total = rated.reduce((sum, entry) => sum + (entry.rating ?? 0), 0);
  return { average: total / rated.length, count: rated.length };
}

export interface ReviewRow {
  review: Review;
  author: Profile;
  authorRating: number | null;
}

export function getPublishedReviews(workId: string, excludeUserId?: string): ReviewRow[] {
  const db = readDb();
  return db.reviews
    .filter(
      (review) =>
        review.workId === workId &&
        review.isPublished &&
        review.userId !== excludeUserId,
    )
    .sort((a, b) => ((a.publishedAt ?? "") < (b.publishedAt ?? "") ? 1 : -1))
    .map((review) => {
      const entry = db.libraryEntries.find(
        (item) => item.userId === review.userId && item.workId === workId,
      );
      return {
        review,
        author: db.profiles.find((profile) => profile.id === review.userId)!,
        authorRating: entry?.ratingPublic ? entry.rating : null,
      };
    })
    .filter((row) => Boolean(row.author));
}

export function getDiaryForUser(
  userId: string,
  workId?: string,
  includePrivate = false,
): DiaryEntry[] {
  const db = readDb();
  return db.diaryEntries
    .filter((entry) => entry.userId === userId)
    .filter((entry) => (workId ? entry.workId === workId : true))
    .filter((entry) => (includePrivate ? true : entry.isPublic))
    .sort((a, b) => (a.watchedOn < b.watchedOn ? 1 : -1));
}

export function countPublicByUser(userId: string) {
  const db = readDb();
  return {
    diary: db.diaryEntries.filter((entry) => entry.userId === userId && entry.isPublic).length,
    reviews: db.reviews.filter((review) => review.userId === userId && review.isPublished).length,
    library: db.libraryEntries.filter((entry) => entry.userId === userId).length,
  };
}

export function followersAndFollowing(userId: string) {
  const db = readDb();
  return {
    followers: db.follows.filter((follow) => follow.followingId === userId).length,
    following: db.follows.filter((follow) => follow.followerId === userId).length,
  };
}

export function isFollowing(followerId: string, followingId: string): boolean {
  return readDb().follows.some(
    (follow) => follow.followerId === followerId && follow.followingId === followingId,
  );
}

export function getFollowedIds(userId: string): string[] {
  return readDb()
    .follows.filter((follow) => follow.followerId === userId)
    .map((follow) => follow.followingId);
}

export interface FeedItem {
  kind: "diary" | "review";
  id: string;
  publishedAt: string;
  user: { id: string; username: string; displayName: string };
  work: {
    id: string;
    title: string;
    originalTitle: string | null;
    year: number | null;
    type: WorkType;
  };
  watchedOn?: string;
  rating?: number | null;
  body?: string;
  hasSpoilers?: boolean;
}

export interface FeedPage {
  items: FeedItem[];
  nextCursor: string | null;
}

export function getFeed(options: {
  viewerId: string;
  cursor?: string | null;
  limit?: number;
}): FeedPage {
  const { viewerId, cursor, limit = 15 } = options;
  const db = readDb();
  const followed = new Set(getFollowedIds(viewerId));
  const items: FeedItem[] = [];

  for (const entry of db.diaryEntries) {
    if (!entry.isPublic || !entry.publishedAt || !followed.has(entry.userId)) continue;
    const work = byId(db.works, entry.workId);
    const user = byId(db.profiles, entry.userId);
    if (!work || !user) continue;
    const library = db.libraryEntries.find(
      (row) => row.userId === entry.userId && row.workId === entry.workId,
    );
    items.push({
      kind: "diary",
      id: entry.id,
      publishedAt: entry.publishedAt,
      user: { id: user.id, username: user.username, displayName: user.displayName },
      work: {
        id: work.id,
        title: work.title,
        originalTitle: work.originalTitle,
        year: work.year,
        type: work.type,
      },
      watchedOn: entry.watchedOn,
      rating: library?.ratingPublic ? library.rating : null,
    });
  }

  for (const review of db.reviews) {
    if (!review.isPublished || !review.publishedAt || !followed.has(review.userId)) continue;
    const work = byId(db.works, review.workId);
    const user = byId(db.profiles, review.userId);
    if (!work || !user) continue;
    const library = db.libraryEntries.find(
      (row) => row.userId === review.userId && row.workId === review.workId,
    );
    items.push({
      kind: "review",
      id: review.id,
      publishedAt: review.publishedAt,
      user: { id: user.id, username: user.username, displayName: user.displayName },
      work: {
        id: work.id,
        title: work.title,
        originalTitle: work.originalTitle,
        year: work.year,
        type: work.type,
      },
      rating: library?.ratingPublic ? library.rating : null,
      body: review.body,
      hasSpoilers: review.hasSpoilers,
    });
  }

  items.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  const filtered = cursor ? items.filter((item) => item.publishedAt < cursor) : items;
  const page = filtered.slice(0, limit);
  return {
    items: page,
    nextCursor: filtered.length > limit ? page[page.length - 1].publishedAt : null,
  };
}

export function getSuggestedUsers(viewerId: string, limit = 4): Profile[] {
  const db = readDb();
  const followed = new Set(getFollowedIds(viewerId));
  return db.profiles
    .filter((profile) => profile.id !== viewerId && !followed.has(profile.id))
    .slice(0, limit);
}

export function getPublishedReviewsForUser(userId: string, includeDrafts: boolean): {
  review: Review;
  work: Work;
}[] {
  const db = readDb();
  return db.reviews
    .filter((review) => review.userId === userId && (includeDrafts || review.isPublished))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .map((review) => ({ review, work: byId(db.works, review.workId) }))
    .filter((row): row is { review: Review; work: Work } => Boolean(row.work));
}
