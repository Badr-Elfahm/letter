export type WorkType = "movie" | "tv" | "game" | "book";

export type WorkStatus = "planned" | "in_progress" | "completed" | "dropped";

export const WORK_STATUSES: WorkStatus[] = ["planned", "in_progress", "completed", "dropped"];

export const WORK_TYPES: WorkType[] = ["movie", "tv", "game", "book"];

export interface Work {
  id: string;
  type: WorkType;
  source: string;
  externalId: string;
  title: string;
  originalTitle: string | null;
  year: number | null;
  overview: string | null;
}

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  createdAt: string;
}

export interface Credential {
  userId: string;
  salt: string;
  hash: string;
}

export interface LibraryEntry {
  id: string;
  userId: string;
  workId: string;
  status: WorkStatus;
  rating: number | null;
  ratingPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  workId: string;
  watchedOn: string;
  isPublic: boolean;
  publishedAt: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  workId: string;
  body: string;
  isPublished: boolean;
  hasSpoilers: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

export interface Follow {
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
}

export interface Database {
  profiles: Profile[];
  credentials: Credential[];
  works: Work[];
  libraryEntries: LibraryEntry[];
  diaryEntries: DiaryEntry[];
  reviews: Review[];
  follows: Follow[];
  sessions: Session[];
}
