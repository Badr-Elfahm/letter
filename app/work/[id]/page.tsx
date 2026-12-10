import Link from "next/link";
import { notFound } from "next/navigation";
import { getViewer } from "@/lib/auth";
import {
  formatDate,
  getDiaryForUser,
  getLibraryEntry,
  getPublishedReviews,
  getRatingSummary,
  getReviewFor,
  getWorkOrPreview,
  ratingText,
  stars,
  statusLabel,
  TYPE_LABELS,
} from "@/lib/data";
import { Poster } from "@/components/WorkCard";
import { Stars } from "@/components/Stars";
import { SpoilerText } from "@/components/SpoilerText";
import { WorkActions } from "@/components/WorkActions";

export const dynamic = "force-dynamic";

export default async function WorkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const work = await getWorkOrPreview(id);
  if (!work) notFound();

  const viewer = await getViewer();
  const entry = viewer ? getLibraryEntry(viewer.id, work.id) : null;
  const myReview = viewer ? getReviewFor(viewer.id, work.id) : null;
  const summary = getRatingSummary(work.id);
  const reviews = getPublishedReviews(work.id, viewer?.id);
  const diary = viewer ? getDiaryForUser(viewer.id, work.id, true) : [];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <div className="work-header">
        <Poster work={work} large />
        <div className="info">
          <div>
            <h1 className="page-title" style={{ margin: 0 }}>
              {work.title}
            </h1>
            {work.originalTitle && work.originalTitle !== work.title ? (
              <p className="muted" dir="ltr">
                {work.originalTitle}
              </p>
            ) : null}
          </div>

          <div className="row wrap">
            <span className="badge type">{TYPE_LABELS[work.type]}</span>
            {work.year ? <span className="muted">{work.year}</span> : null}
            {entry ? (
              <span className="badge status">{statusLabel(entry.status, work.type)}</span>
            ) : null}
          </div>

          <div className="row wrap">
            {summary.average !== null ? (
              <>
                <span className="stars">{stars(Math.round(summary.average))}</span>
                <span className="muted small">
                  {ratingText(summary.average)} · {summary.count} تقييمًا
                </span>
              </>
            ) : (
              <span className="muted small">لا تقييمات عامة بعد.</span>
            )}
          </div>

          {work.overview ? <p>{work.overview}</p> : null}
        </div>
      </div>

      <div className="two-col">
        <div className="stack">
          <h2 className="section-title">مراجعات المجتمع ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="muted small">لا مراجعات منشورة لهذا العمل بعد.</p>
          ) : (
            reviews.map((row) => (
              <article key={row.review.id} className="card stack">
                <div className="row wrap" style={{ justifyContent: "space-between" }}>
                  <Link href={`/u/${row.author.username}`} className="work-title">
                    {row.author.displayName}
                  </Link>
                  {row.authorRating !== null ? <Stars rating={row.authorRating} /> : null}
                </div>
                {row.review.hasSpoilers ? (
                  <SpoilerText text={row.review.body} />
                ) : (
                  <p className="review-text">{row.review.body}</p>
                )}
                <span className="muted small">
                  {row.review.publishedAt ? formatDate(row.review.publishedAt) : ""}
                </span>
              </article>
            ))
          )}
        </div>

        <div className="stack">
          {viewer ? (
            <>
              <div className="card stack">
                <h2 className="section-title">إجراءاتك</h2>
                <WorkActions
                  workId={work.id}
                  workType={work.type}
                  entry={entry}
                  review={myReview}
                  today={today}
                />
              </div>

              <div className="card stack">
                <h2 className="section-title">سجلك لهذا العمل</h2>
                {diary.length === 0 ? (
                  <p className="muted small">لا تسجيلات بعد.</p>
                ) : (
                  diary.map((row) => (
                    <div
                      key={row.id}
                      className="row"
                      style={{ justifyContent: "space-between" }}
                    >
                      <span>{formatDate(row.watchedOn)}</span>
                      <span className="badge">{row.isPublic ? "عام" : "خاص"}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="card stack">
              <p>سجّل دخولك لتحفظ العمل وتقيّمه وتكتب عنه.</p>
              <Link href="/login" className="btn primary">
                دخول
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
