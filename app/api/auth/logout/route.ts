import { NextResponse } from "next/server";
import { deleteSession, getSessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  const token = await getSessionToken();
  if (token) deleteSession(token);

  const response = NextResponse.redirect(new URL("/login", request.url), { status: 303 });
  response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
