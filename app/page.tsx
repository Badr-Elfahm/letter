import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { getFeed, getSuggestedUsers } from "@/lib/data";
import { LoadMoreFeed } from "@/components/LoadMoreFeed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const viewer = await getViewer();

  if (!viewer) {
    return (
      <div className="stack" style={{ marginTop: 48 }}>
        <h1 className="page-title">سجّل ما تشاهده، وتابع من تثق بذوقهم.</h1>
        <p className="muted">
          الأفلام والمسلسلات والألعاب والكتب في حساب واحد. قيّمها، اكتب عنها، واكتشف أعمالًا
          جديدة من أشخاص تتابعهم.
        </p>
        <div className="row wrap">
          <Link href="/signup" className="btn primary">
            أنشئ حسابًا
          </Link>
          <Link href="/login" className="btn">
            دخول
          </Link>
          <Link href="/search" className="btn ghost">
            ابحث عن عمل
          </Link>
        </div>
      </div>
    );
  }

  const page = getFeed({ viewerId: viewer.id });
  const suggestions = getSuggestedUsers(viewer.id);

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <div className="row wrap" style={{ justifyContent: "space-between" }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          خلاصة متابعتك
        </h1>
        <Link href="/search" className="btn small">
          ابحث عن أشخاص وأعمال
        </Link>
      </div>

      {page.items.length === 0 ? (
        <div className="empty">
          <p>لا يوجد نشاط بعد ممن تتابعهم.</p>
          {suggestions.length > 0 ? (
            <>
              <p className="small">ابدأ بمتابعة هؤلاء:</p>
              <div className="row wrap" style={{ justifyContent: "center" }}>
                {suggestions.map((profile) => (
                  <Link key={profile.id} href={`/u/${profile.username}`} className="btn small">
                    {profile.displayName} · @{profile.username}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p className="small">ابحث عن أشخاص لتتابعهم، أو ابحث عن عمل وأضفه إلى مكتبتك.</p>
          )}
          <Link href="/search" className="btn primary small">
            ابدأ من البحث
          </Link>
        </div>
      ) : (
        <LoadMoreFeed initialItems={page.items} initialCursor={page.nextCursor} />
      )}
    </div>
  );
}
