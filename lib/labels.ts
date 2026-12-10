import type { WorkStatus, WorkType } from "./types";

export const TYPE_LABELS: Record<WorkType, string> = {
  movie: "فيلم",
  tv: "مسلسل",
  game: "لعبة",
  book: "كتاب",
};

const STATUS_BASE: Record<WorkStatus, string> = {
  planned: "لاحقًا",
  in_progress: "جارٍ الآن",
  completed: "أنهيته",
  dropped: "توقفت عنه",
};

const STATUS_BY_TYPE: Partial<Record<WorkType, Partial<Record<WorkStatus, string>>>> = {
  movie: { in_progress: "أشاهده الآن", completed: "شاهدته" },
  tv: { in_progress: "أشاهده الآن", completed: "أنهيته" },
  book: { in_progress: "أقرأه الآن", completed: "قرأته" },
  game: { in_progress: "ألعبه الآن", completed: "أنهيته" },
};

export function statusLabel(status: WorkStatus, type: WorkType): string {
  return STATUS_BY_TYPE[type]?.[status] ?? STATUS_BASE[status];
}

export function statusOptions(type: WorkType): { value: WorkStatus; label: string }[] {
  return (["planned", "in_progress", "completed", "dropped"] as WorkStatus[]).map((value) => ({
    value,
    label: statusLabel(value, type),
  }));
}

export function ratingText(rating: number | null): string {
  if (rating === null) return "بلا تقييم";
  const half = rating / 2;
  return Number.isInteger(half) ? `${half.toFixed(0)} / 5` : `${half.toFixed(1)} / 5`;
}

export function stars(rating: number | null): string {
  if (rating === null) return "";
  const full = Math.floor(rating / 2);
  const half = rating % 2 === 1;
  return "★".repeat(full) + (half ? "½" : "");
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("ar", {
    dateStyle: "medium",
    numberingSystem: "latn",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function relativeDate(value: string): string {
  const diff = Date.now() - new Date(value).getTime();
  const day = 86400000;
  if (diff < 3600000) return "قبل قليل";
  if (diff < day) return "اليوم";
  if (diff < 2 * day) return "أمس";
  if (diff < 30 * day) return `قبل ${Math.floor(diff / day)} يومًا`;
  return formatDate(value);
}
