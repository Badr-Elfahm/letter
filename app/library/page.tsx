import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { getLibrary, statusLabel, type LibraryFilters } from "@/lib/data";
import type { WorkStatus, WorkType } from "@/lib/types";
import { Poster } from "@/components/WorkCard";
import { Stars } from "@/components/Stars";

export const dynamic = "force-dynamic";

const TYPES: { value: WorkType | "all"; label: string }[] = [
  { value: "all", label: "كل الأنواع" },
  { value: "movie", label: "أفلام" },
  { value: "tv", label: "مسلسلات" },
  { value: "game", label: "ألعاب" },
  { value: "book", label: "كتب" },
];

const STATUS: { value: WorkStatus | "all"; label: string }[] = [
  { value: "all", label: "كل الحالات" },
  { value: "planned", label: "لاحقًا" },
  { value: "in_progress", label: "جارٍ الآن" },
  { value: "completed", label: "أنهيته" },
  { value: "dropped", label: "توقفت عنه" },
];

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; sort?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  const params = await searchParams;
  const type = (types(params.type) ?? "all") as WorkType | "all";
  const status = (statuses(params.status) ?? "all") as WorkStatus | "all";
  const sort = params.sort === "rating" ? "rating" : "updated";

  const filters: LibraryFilters = { type, status, sort };
  const rows = getLibrary(viewer.id, filters);

  const link = (next: Partial<{ type: string; status: string; sort: string }>) => {
    const query = new URLSearchParams({
      type,
      status,
      sort,
      ...next,
    } as Record<string, string>);
    return `/library?${query.toString()}`;
  };

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <h1 className="page-title" style={{ margin: 0 }}>
        مكتبتي
      </h1>

      <div className="tabs">
        {TYPES.map((item) => (
          <Link
            key={item.value}
            href={link({ type: item.value })}
            className="tab"
            data-active={type === item.value}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="tabs">
        {STATUS.map((item) => (
          <Link
            key={item.value}
            href={link({ status: item.value })}
            className="tab"
            data-active={status === item.value}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href={link({ sort: sort === "rating" ? "updated" : "rating" })}
          className="tab"
          data-active={sort === "rating"}
        >
          {sort === "rating" ? "مرتّبة بالتقييم" : "رتّب بالتقييم"}
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="empty">
          <p>لا أعمال بهذه التصفية.</p>
          <Link href="/search" className="btn primary small">
            ابحث عن عمل
          </Link>
        </div>
      ) : (
        <div className="grid-cards">
          {rows.map(({ entry, work }) => (
            <div key={entry.id} className="work-card">
              <Link href={`/work/${work.id}`}>
                <Poster work={work} />
              </Link>
              <div className="body">
                <Link href={`/work/${work.id}`} className="work-title">
                  {work.title}
                </Link>
                <div className="row wrap">
                  <span className="badge status">{statusLabel(entry.status, work.type)}</span>
                  <Stars rating={entry.rating} />
                </div>
                <span className="work-sub">
                  {entry.ratingPublic ? "التقييم عام" : "التقييم خاص"} · آخر تحديث{" "}
                  {new Intl.DateTimeFormat("ar", { dateStyle: "medium", numberingSystem: "latn" }).format(
                    new Date(entry.updatedAt),
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function types(value: string | undefined): WorkType | "all" | undefined {
  const allowed = ["all", "movie", "tv", "game", "book"];
  return value && allowed.includes(value) ? (value as WorkType | "all") : undefined;
}

function statuses(value: string | undefined): WorkStatus | "all" | undefined {
  const allowed = ["all", "planned", "in_progress", "completed", "dropped"];
  return value && allowed.includes(value) ? (value as WorkStatus | "all") : undefined;
}
