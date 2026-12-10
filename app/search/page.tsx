import Link from "next/link";
import { searchUsers, searchWorks, TYPE_LABELS } from "@/lib/data";
import { searchTmdb } from "@/lib/tmdb";
import { WorkCard } from "@/components/WorkCard";
import type { WorkType } from "@/lib/types";

export const dynamic = "force-dynamic";

const TABS: { value: WorkType | "all" | "users"; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "movie", label: "أفلام" },
  { value: "tv", label: "مسلسلات" },
  { value: "game", label: "ألعاب" },
  { value: "book", label: "كتب" },
  { value: "users", label: "أشخاص" },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const rawType = params.type ?? "all";
  const tab = TABS.some((item) => item.value === rawType) ? rawType : "all";

  const searchWorksTab = tab !== "users" && Boolean(query);
  const workTab = tab as WorkType | "all";
  const local = searchWorksTab ? searchWorks(query, workTab) : null;
  const remote = searchWorksTab ? await searchTmdb(query, workTab) : { results: [], failures: [] };

  const localIds = new Set((local?.works ?? []).map((work) => work.id));
  const works = [
    ...(local?.works ?? []),
    ...remote.results.filter((work) => !localIds.has(work.id)),
  ];

  const users = tab === "users" && query ? searchUsers(query) : [];

  const tabHref = (value: string) =>
    `/search?q=${encodeURIComponent(query)}&type=${value}`;

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <h1 className="page-title" style={{ margin: 0 }}>
        البحث
      </h1>

      <form action="/search" method="get" className="row wrap">
        <input
          name="q"
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          defaultValue={query}
          placeholder="ابحث عن فيلم أو مسلسل أو لعبة أو كتاب، أو اسم مستخدم"
        />
        <input type="hidden" name="type" value={tab} />
        <button className="btn primary" type="submit">
          ابحث
        </button>
      </form>

      <div className="tabs">
        {TABS.map((item) => (
          <Link key={item.value} href={tabHref(item.value)} className="tab" data-active={tab === item.value}>
            {item.label}
          </Link>
        ))}
      </div>

      {remote.failures.map((failure) => (
        <div key={failure.message} className="notice">
          تعذّر البحث في {failure.source}: {failure.message}
          {failure.message.includes("TMDB_API_KEY") ? (
            <>
              {" "}
              أضف المفتاح إلى ملف <span dir="ltr">.env.local</span> ثم أعد تشغيل الخادم.
            </>
          ) : null}{" "}
          نعرض الآن ما في الكتالوج المحلي فقط.
        </div>
      ))}

      {!query ? (
        <div className="empty">
          <p>اكتب كلمة للبحث. مثلًا «Dune» أو «كثيب».</p>
        </div>
      ) : tab === "users" ? (
        users.length === 0 ? (
          <div className="empty">
            <p>لا يوجد مستخدم بهذا الاسم.</p>
          </div>
        ) : (
          <div className="grid-search">
            {users.map((profile) => (
              <Link key={profile.id} href={`/u/${profile.username}`} className="card row wrap">
                <div className="avatar" style={{ width: 44, height: 44, fontSize: 18 }}>
                  {profile.displayName.charAt(0)}
                </div>
                <div className="stack" style={{ gap: 2 }}>
                  <span className="work-title">{profile.displayName}</span>
                  <span className="work-sub" dir="ltr">
                    @{profile.username}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : works.length > 0 ? (
        <>
          <div className="grid-cards">
            {works.map((work) => (
              <WorkCard
                key={work.id}
                work={work}
                meta={localIds.has(work.id) ? undefined : "TMDB"}
              />
            ))}
          </div>
          <p className="muted small">
            النتائج من الكتالوج المحلي ومن TMDB. أعمال TMDB تُحفظ في الكتالوج عند أول حفظ.
            {" "}
            {TYPE_LABELS.movie} و{TYPE_LABELS.tv} فقط تأتي من TMDB.
          </p>
        </>
      ) : (
        <div className="empty">
          <p>لا توجد نتائج لهذه الكلمة.</p>
          <Link href="/search" className="btn small">
            بحث جديد
          </Link>
        </div>
      )}
    </div>
  );
}
