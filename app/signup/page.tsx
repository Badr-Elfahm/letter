import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const viewer = await getViewer();
  if (viewer) redirect("/");
  const { error } = await searchParams;

  return (
    <div className="card auth-card stack">
      <h1 className="section-title">حساب جديد</h1>
      {error ? <p className="form-error">{error}</p> : null}
      <form className="stack" action="/api/auth/signup" method="post">
        <div className="field">
          <label htmlFor="displayName">الاسم الظاهر</label>
          <input id="displayName" name="displayName" className="input" required maxLength={40} />
        </div>
        <div className="field">
          <label htmlFor="username">اسم المستخدم</label>
          <input
            id="username"
            name="username"
            className="input"
            dir="ltr"
            required
            pattern="[a-z0-9_]{3,20}"
            title="حروف إنجليزية صغيرة أو أرقام، من 3 إلى 20 حرفًا"
          />
        </div>
        <div className="field">
          <label htmlFor="password">كلمة المرور</label>
          <input
            id="password"
            name="password"
            className="input"
            type="password"
            required
            minLength={8}
          />
        </div>
        <button className="btn primary" type="submit">
          إنشاء الحساب
        </button>
      </form>
      <p className="muted small">
        لديك حساب؟ <Link href="/login">دخول</Link>
      </p>
    </div>
  );
}
