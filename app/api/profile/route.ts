import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { getViewer } from "@/lib/auth";

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.redirect(new URL("/login", request.url), { status: 303 });

  const form = await request.formData();
  const displayName = String(form.get("displayName") ?? "").trim();
  const bio = String(form.get("bio") ?? "").trim();

  if (displayName.length < 1 || displayName.length > 40) {
    return NextResponse.redirect(
      new URL(`/settings?error=${encodeURIComponent("اكتب اسمًا من 1 إلى 40 حرفًا.")}`, request.url),
      { status: 303 },
    );
  }
  if (bio.length > 280) {
    return NextResponse.redirect(
      new URL(`/settings?error=${encodeURIComponent("النبذة أطول من 280 حرفًا.")}`, request.url),
      { status: 303 },
    );
  }

  mutate((db) => {
    const profile = db.profiles.find((item) => item.id === viewer.id);
    if (profile) {
      profile.displayName = displayName;
      profile.bio = bio;
    }
  });

  return NextResponse.redirect(new URL(`/settings?saved=1`, request.url), { status: 303 });
}
