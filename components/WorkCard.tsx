import Link from "next/link";
import type { Work, WorkType } from "@/lib/types";
import { TYPE_LABELS } from "@/lib/labels";

const GRADIENTS: Record<WorkType, string> = {
  movie: "linear-gradient(150deg, #4ea3ff, #3ecf8e)",
  tv: "linear-gradient(150deg, #f2c14e, #ff7a59)",
  game: "linear-gradient(150deg, #a78bfa, #4ea3ff)",
  book: "linear-gradient(150deg, #3ecf8e, #f2c14e)",
};

export function Poster({
  work,
  large = false,
}: {
  work: Pick<Work, "title" | "type">;
  large?: boolean;
}) {
  return (
    <div
      className={large ? "poster large" : "poster"}
      style={{ background: GRADIENTS[work.type] }}
      aria-hidden="true"
    >
      {work.title.trim().charAt(0)}
    </div>
  );
}

export function WorkCard({
  work,
  meta,
  href,
}: {
  work: Pick<Work, "id" | "title" | "originalTitle" | "year" | "type">;
  meta?: string;
  href?: string;
}) {
  const target = href ?? `/work/${work.id}`;
  return (
    <Link href={target} className="work-card">
      <Poster work={work} />
      <div className="body">
        <span className="work-title">{work.title}</span>
        {work.originalTitle && work.originalTitle !== work.title ? (
          <span className="work-sub" dir="ltr">
            {work.originalTitle}
          </span>
        ) : null}
        <div className="row wrap">
          <span className="badge type">{TYPE_LABELS[work.type]}</span>
          {work.year ? <span className="work-sub">{work.year}</span> : null}
          {meta ? <span className="badge status">{meta}</span> : null}
        </div>
      </div>
    </Link>
  );
}
