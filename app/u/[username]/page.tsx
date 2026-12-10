import Link from "next/link";
import { notFound } from "next/navigation";
import { getViewer } from "@/lib/auth";
import {
  countPublicByUser,
  followersAndFollowing,
  formatDate,
  getDiaryForUser,
  getProfileByUsername,
  getPublishedReviewsForUser,
  getWork,
  isFollowing,
  statusLabel,
  TYPE_LABELS,
} from "@/lib/data";
import { FollowButton } from "@/components/FollowButton";
import { SpoilerText } from "@/components/SpoilerText";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = getProfileByUsername(username);
  if (!profile) notFound();

  const viewer = await getViewer();
  const isOwn = viewer?.id === profile.id;
  const stats = countPublicByUser(profile.id);
  const counts = followersAndFollowing(profile.id);
  const following = viewer ? isFollowing(viewer.id, profile.id) : false;

  const diary = getDiaryForUser(profile.id, undefined, isOwn);
  const reviews = getPublishedReviewsForUser(profile.id, isOwn);

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <div className="card stack">
        <div className="profile-head">
          <div className="avatar">{profile.displayName.charAt(0)}</div>
          <div className="stack" style={{ gap: 4, flex: 1 }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              {profile.displayName}
            </h1>
            <span className="muted small" dir="ltr">
              @{profile.username}
            </span>
            {profile.bio ? <p>{profile.bio}</p> : null}
          </div>
          <div className="row">
            {isOwn ? (
              <Link href="/settings" className="btn small">
                تعديل الملف
              </Link>
            ) : (
              <FollowButton userId={profile.id} following={following} isSelf={false} />
            )}
          </div>
        </div>

        <div className="stat-row">
          <div>
            <strong>{counts.followers}</strong>
            متابع
          </div>
          <div>
            <strong>{counts.following}</strong>
            يتابع
          </div>
          <div>
            <strong>{stats.library}</strong>
            في المكتبة
          </div>
          <div>
            <strong>{stats.reviews}</strong>
            مراجعة منشورة
          </div>
        </div>

        {isOwn ? (
          <p className="muted small">
            تشاهد ملفك بكل ما فيه، بما في ذلك المسودات والتسجيلات الخاصة.{" "}
            <Link href="/library">اذهب إلى مكتبتك</Link>
          </p>
        ) : null}
      </div>

      <div className="two-col equal">
        <div className="stack">
          <h2 className="section-title">السجل</h2>
          {diary.length === 0 ? (
            <p className="muted small">لا تسجيلات ظاهرة.</p>
          ) : (
            diary.map((row) => {
              const work = getWork(row.workId);
              if (!work) return null;
              return (
                <div key={row.id} className="card stack" style={{ gap: 6 }}>
                  <div className="row wrap" style={{ justifyContent: "space-between" }}>
                    <Link href={`/work/${work.id}`} className="work-title">
                      {work.title}
                    </Link>
                    <span className="badge type">{TYPE_LABELS[work.type]}</span>
                  </div>
                  <div className="row wrap small">
                    <span className="muted">{formatDate(row.watchedOn)}</span>
                    {isOwn ? (
                      <span className="badge">{row.isPublic ? "عام" : "خاص"}</span>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="stack">
          <h2 className="section-title">المراجعات</h2>
          {reviews.length === 0 ? (
            <p className="muted small">لا مراجعات ظاهرة.</p>
          ) : (
            reviews.map(({ review, work }) => (
              <article key={review.id} className="card stack">
                <div className="row wrap" style={{ justifyContent: "space-between" }}>
                  <Link href={`/work/${work.id}`} className="work-title">
                    {work.title}
                  </Link>
                  {isOwn && !review.isPublished ? (
                    <span className="badge">مسودة</span>
                  ) : null}
                </div>
                {review.hasSpoilers && review.isPublished ? (
                  <SpoilerText text={review.body} />
                ) : (
                  <p className="review-text">{review.body}</p>
                )}
                <span className="muted small">
                  {statusLabel("completed", work.type)} ·{" "}
                  {review.publishedAt ? formatDate(review.publishedAt) : formatDate(review.updatedAt)}
                </span>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
