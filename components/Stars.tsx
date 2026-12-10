import { stars, ratingText } from "@/lib/labels";

export function Stars({ rating }: { rating: number | null }) {
  if (rating === null) return <span className="muted small">بلا تقييم</span>;
  return (
    <span className="row" style={{ gap: 6 }}>
      <span className="stars" aria-label={`${rating} من 10`}>
        {stars(rating)}
      </span>
      <span className="muted small">{ratingText(rating)}</span>
    </span>
  );
}
