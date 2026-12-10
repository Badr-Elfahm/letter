import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { newId, hashPassword } from "@/lib/password";
import { createSession, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";
import type { Profile } from "@/lib/types";

const USERNAME = /^[a-z0-9_]{3,20}$/;

export async function POST(request: Request) {
  const form = await request.formData();
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const displayName = String(form.get("displayName") ?? "").trim();
  const password = String(form.get("password") ?? "");

  const fail = (message: string) =>
    NextResponse.redirect(
      new URL(`/signup?error=${encodeURIComponent(message)}`, request.url),
      { status: 303 },
    );

  if (!USERNAME.test(username)) return fail("اسم المستخدم بحروف إنجليزية صغيرة أو أرقام، من 3 إلى 20 حرفًا.");
  if (displayName.length < 1 || displayName.length > 40) return fail("اكتب اسمًا ظاهرًا من 1 إلى 40 حرفًا.");
  if (password.length < 8) return fail("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");

  const taken = mutate((db) => db.profiles.some((profile) => profile.username === username));
  if (taken) return fail("اسم المستخدم مستخدم بالفعل.");

  const { salt, hash } = hashPassword(password);
  const profile: Profile = {
    id: newId(),
    username,
    displayName,
    bio: "",
    createdAt: new Date().toISOString(),
  };

  mutate((db) => {
    db.profiles.push(profile);
    db.credentials.push({ userId: profile.id, salt, hash });
  });

  const token = createSession(profile.id);
  const response = NextResponse.redirect(new URL("/", request.url), { status: 303 });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return response;
}
