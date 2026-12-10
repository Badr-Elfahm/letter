import Link from "next/link";
import type { FeedItem } from "@/lib/data";
import { TYPE_LABELS, formatDate, relativeDate } from "@/lib/labels";
import { Poster } from "./WorkCard";
import { Stars } from "./Stars";
import { SpoilerText } from "./SpoilerText";

export function FeedEntry({ item }: { item: FeedItem }) {
  return (
    <article className="card feed-item">
      <div className="feed-head">
        <Link href={`/u/${item.user.username}`} className="name">
          {item.user.displayName}
        </Link>
        <span className="muted">
          {item.kind === "diary" ? "سجّل مشاهدة" : "نشر مراجعة"}
        </span>
        <span className="muted">·</span>
        <span className="muted">{relativeDate(item.publishedAt)}</span>
      </div>

      <div className="feed-body">
        <Link href={`/work/${item.work.id}`}>
          <Poster work={item.work} />
        </Link>
        <div className="body">
          <div className="row wrap" style={{ gap: 8 }}>
            <Link href={`/work/${item.work.id}`} className="work-title">
              {item.work.title}
            </Link>
            <span className="badge type">{TYPE_LABELS[item.work.type]}</span>
            {item.work.year ? <span className="work-sub">{item.work.year}</span> : null}
          </div>

          {item.watchedOn ? (
            <span className="work-sub">تاريخ المشاهدة: {formatDate(item.watchedOn)}</span>
          ) : null}

          {typeof item.rating === "number" ? <Stars rating={item.rating} /> : null}

          {item.body ? (
            item.hasSpoilers ? (
              <SpoilerText text={item.body} />
            ) : (
              <p className="review-text">{item.body}</p>
            )
          ) : null}
        </div>
      </div>
    </article>
  );
}
