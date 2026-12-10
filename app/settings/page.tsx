import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const { error, saved } = await searchParams;

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <h1 className="page-title" style={{ margin: 0 }}>
        الإعدادات
      </h1>

      {error ? <p className="form-error">{error}</p> : null}
      {saved ? <p className="form-ok">حُفظت التغييرات.</p> : null}

      <div className="card stack">
        <h2 className="section-title">الحساب</h2>
        <form className="stack" action="/api/profile" method="post">
          <div className="field">
            <label htmlFor="displayName">الاسم الظاهر</label>
            <input
              id="displayName"
              name="displayName"
              className="input"
              defaultValue={viewer.displayName}
              maxLength={40}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="bio">نبذة</label>
            <textarea
              id="bio"
              name="bio"
              className="textarea"
              defaultValue={viewer.bio}
              maxLength={280}
            />
          </div>
          <span className="muted small" dir="ltr">
            @{viewer.username}
          </span>
          <div className="row">
            <button className="btn primary" type="submit">
              حفظ
            </button>
            <Link href={`/u/${viewer.username}`} className="btn ghost">
              عرض الملف
            </Link>
          </div>
        </form>
      </div>

      <div className="card stack">
        <h2 className="section-title">استيراد من Letterboxd</h2>
        <p className="muted small">
          الاستيراد (التقييمات وقائمة المشاهدة) في المرحلة 3. التقييمات المستوردة ستكون خاصة
          افتراضيًا، وإعادة رفع الملف لن تكرر الأعمال.
        </p>
      </div>

      <div className="card stack">
        <h2 className="section-title">الخصوصية</h2>
        <p className="muted small">
          مكتبتك وسجلّك خاصان افتراضيًا. اختر «انشر» عند إضافة تسجيل أو مراجعة، أو أظهر تقييمك
          من صفحة العمل. يمكنك أيضًا حذفهما من الخلاصة في أي وقت.
        </p>
      </div>
    </div>
  );
}
