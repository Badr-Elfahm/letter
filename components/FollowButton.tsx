"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FollowButton({
  userId,
  following,
  isSelf,
}: {
  userId: string;
  following: boolean;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [isFollowing, setIsFollowing] = useState(following);
  const [busy, setBusy] = useState(false);

  if (isSelf) return null;

  async function toggle() {
    setBusy(true);
    const method = isFollowing ? "DELETE" : "PUT";
    const response = await fetch(`/api/users/${userId}/follow`, { method });
    setBusy(false);
    if (response.ok) {
      setIsFollowing(!isFollowing);
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      className={isFollowing ? "btn ghost" : "btn primary"}
      onClick={toggle}
      disabled={busy}
    >
      {isFollowing ? "إلغاء المتابعة" : "متابعة"}
    </button>
  );
}
