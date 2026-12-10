import { cookies } from "next/headers";
import { readDb, mutate } from "./db";
import { newToken } from "./password";
import type { Profile } from "./types";

export const SESSION_COOKIE = "letter_session";
const SESSION_DAYS = 30;

export async function getSessionToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(SESSION_COOKIE)?.value ?? null;
}

export function userFromToken(token: string | null): Profile | null {
  if (!token) return null;
  const db = readDb();
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  return db.profiles.find((profile) => profile.id === session.userId) ?? null;
}

export async function getViewer(): Promise<Profile | null> {
  return userFromToken(await getSessionToken());
}

export function createSession(userId: string): string {
  const token = newToken();
  mutate((db) => {
    db.sessions.push({ token, userId, createdAt: new Date().toISOString() });
  });
  return token;
}

export function deleteSession(token: string): void {
  mutate((db) => {
    db.sessions = db.sessions.filter((session) => session.token !== token);
  });
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
};
