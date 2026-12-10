"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { LibraryEntry, Review, WorkStatus, WorkType } from "@/lib/types";
import { statusOptions } from "@/lib/labels";
import { Stars } from "./Stars";

interface Props {
  workId: string;
  workType: WorkType;
  entry: LibraryEntry | null;
  review: Review | null;
  today: string;
}

type Tab = "save" | "diary" | "review";

export function WorkActions({ workId, workType, entry, review, today }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(review ? "review" : "save");

  return (
    <div className="stack">
      {!entry ? (
        <button
          type="button"
          className="btn primary"
          onClick={async () => {
            await fetch(`/api/library/${workId}`, {
              method: "PATCH",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ status: "planned" }),
            });
            router.refresh();
          }}
        >
          حفظ في «لاحقًا»
        </button>
      ) : null}

      <div className="tabs">
        <button className="tab" data-active={tab === "save"} onClick={() => setTab("save")}>
          الحالة والتقييم
        </button>
        <button className="tab" data-active={tab === "diary"} onClick={() => setTab("diary")}>
          سجّل نشاطًا
        </button>
        <button className="tab" data-active={tab === "review"} onClick={() => setTab("review")}>
          مراجعة
        </button>
      </div>

      {tab === "save" ? <SaveForm workId={workId} workType={workType} entry={entry} /> : null}
      {tab === "diary" ? <DiaryForm workId={workId} today={today} /> : null}
      {tab === "review" ? <ReviewForm workId={workId} review={review} /> : null}
    </div>
  );
}

function SaveForm({
  workId,
  workType,
  entry,
}: {
  workId: string;
  workType: WorkType;
  entry: LibraryEntry | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<WorkStatus>(entry?.status ?? "planned");
  const [rating, setRating] = useState<number | null>(entry?.rating ?? null);
  const [ratingPublic, setRatingPublic] = useState(entry?.ratingPublic ?? false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("saving");
    const response = await fetch(`/api/library/${workId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status, rating, ratingPublic }),
    });
    if (!response.ok) {
      setState("error");
      return;
    }
    setState("saved");
    router.refresh();
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="field">
        <label htmlFor="status">الحالة</label>
        <select
          id="status"
          className="select"
          value={status}
          onChange={(event) => setStatus(event.target.value as WorkStatus)}
        >
          {statusOptions(workType).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>تقييمك (من نصف نجمة إلى خمس)</label>
        <div className="row wrap">
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={rating ?? 0}
            onChange={(event) => {
              const value = Number(event.target.value);
              setRating(value === 0 ? null : value);
            }}
            style={{ flex: 1 }}
          />
          <Stars rating={rating} />
        </div>
      </div>

      <label className="row small">
        <input
          type="checkbox"
          checked={ratingPublic}
          onChange={(event) => setRatingPublic(event.target.checked)}
        />
        أظهر تقييمي في متوسط صفحة العمل
      </label>

      <div className="row">
        <button className="btn primary" type="submit" disabled={state === "saving"}>
          {state === "saving" ? "جارٍ الحفظ…" : "حفظ"}
        </button>
        {state === "saved" ? <span className="form-ok">تم الحفظ.</span> : null}
        {state === "error" ? <span className="form-error">تعذّر الحفظ.</span> : null}
      </div>
    </form>
  );
}

function DiaryForm({ workId, today }: { workId: string; today: string }) {
  const router = useRouter();
  const [watchedOn, setWatchedOn] = useState(today);
  const [isPublic, setIsPublic] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    const response = await fetch("/api/diary", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ workId, watchedOn, isPublic }),
    });
    if (!response.ok) {
      setError("تعذّر حفظ التسجيل. تحقق من التاريخ.");
      return;
    }
    setMessage(isPublic ? "أُضيف التسجيل ونُشر في خلاصة متابعيك." : "أُضيف التسجيل إلى سجلك.");
    router.refresh();
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="field">
        <label htmlFor="watchedOn">تاريخ النشاط</label>
        <input
          id="watchedOn"
          className="input"
          type="date"
          value={watchedOn}
          max={today}
          onChange={(event) => setWatchedOn(event.target.value)}
          required
        />
      </div>

      <label className="row small">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(event) => setIsPublic(event.target.checked)}
        />
        انشر هذا التسجيل لمتابعيّ
      </label>

      <div className="row">
        <button className="btn primary" type="submit">
          أضف التسجيل
        </button>
        {message ? <span className="form-ok">{message}</span> : null}
        {error ? <span className="form-error">{error}</span> : null}
      </div>
      <p className="muted small">يمكنك إضافة تسجيل جديد في كل مرة تعود إلى العمل.</p>
    </form>
  );
}

function ReviewForm({ workId, review }: { workId: string; review: Review | null }) {
  const router = useRouter();
  const [body, setBody] = useState(review?.body ?? "");
  const [isPublished, setIsPublished] = useState(review?.isPublished ?? false);
  const [hasSpoilers, setHasSpoilers] = useState(review?.hasSpoilers ?? false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent, publish: boolean) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    const response = await fetch(`/api/reviews/${workId}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body, isPublished: publish, hasSpoilers }),
    });
    if (!response.ok) {
      setError("اكتب نصًا أولًا، ثم أعد المحاولة.");
      return;
    }
    setIsPublished(publish);
    setMessage(publish ? "نُشرت المراجعة." : "حُفظت كمسودة خاصة.");
    router.refresh();
  }

  return (
    <form className="stack" onSubmit={(event) => submit(event, isPublished)}>
      <div className="field">
        <label htmlFor="review-body">نص المراجعة</label>
        <textarea
          id="review-body"
          className="textarea"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="ما رأيك في العمل؟"
        />
      </div>

      <label className="row small">
        <input
          type="checkbox"
          checked={hasSpoilers}
          onChange={(event) => setHasSpoilers(event.target.checked)}
        />
        تحتوي على حرق
      </label>

      <div className="row wrap">
        <button className="btn primary" type="submit">
          {isPublished ? "نشر التعديل" : "حفظ ونشر"}
        </button>
        <button
          className="btn ghost"
          type="button"
          onClick={(event) => submit(event as unknown as React.FormEvent, false)}
        >
          حفظ كمسودة
        </button>
      </div>

      {message ? <span className="form-ok">{message}</span> : null}
      {error ? <span className="form-error">{error}</span> : null}
      <p className="muted small">
        مسودتك لا تظهر لأحد. المراجعة المنشورة واحدة لكل عمل، وتعديلها لا ينشئ منشورًا جديدًا.
      </p>
    </form>
  );
}
