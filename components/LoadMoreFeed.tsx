"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FeedItem } from "@/lib/data";
import { FeedEntry } from "./FeedEntry";

export function LoadMoreFeed({
  initialItems,
  initialCursor,
}: {
  initialItems: FeedItem[];
  initialCursor: string | null;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [cursor, setCursor] = useState(initialCursor);
  const [busy, setBusy] = useState(false);

  async function loadMore() {
    if (!cursor) return;
    setBusy(true);
    const response = await fetch(`/api/feed?cursor=${encodeURIComponent(cursor)}`);
    setBusy(false);
    if (!response.ok) {
      router.refresh();
      return;
    }
    const page = (await response.json()) as { items: FeedItem[]; nextCursor: string | null };
    setItems((current) => [...current, ...page.items]);
    setCursor(page.nextCursor);
  }

  return (
    <div className="stack">
      {items.map((item) => (
        <FeedEntry key={`${item.kind}-${item.id}`} item={item} />
      ))}
      {cursor ? (
        <button className="btn" type="button" onClick={loadMore} disabled={busy}>
          {busy ? "جارٍ التحميل…" : "المزيد"}
        </button>
      ) : null}
    </div>
  );
}
