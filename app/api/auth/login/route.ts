import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");

  const db = readDb();
  const profile = db.profiles.find((item) => item.username === username);
  const credential = profile
    ? db.credentials.find((item) => item.userId === profile.id)
    : undefined;

  if (!profile || !credential || !verifyPassword(password, credential.salt, credential.hash)) {
    return NextResponse.redirect(
      new URL("/login?error=" + encodeURIComponent("اسم المستخدم أو كلمة المرور غير صحيحة."), request.url),
      { status: 303 },
    );
  }

  const token = createSession(profile.id);
  const response = NextResponse.redirect(new URL("/", request.url), { status: 303 });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return response;
}
