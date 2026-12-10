import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const viewer = await getViewer();
  if (viewer) redirect("/");
  const { error } = await searchParams;

  return (
    <div className="card auth-card stack">
      <h1 className="section-title">دخول</h1>
      {error ? <p className="form-error">{error}</p> : null}
      <form className="stack" action="/api/auth/login" method="post">
        <div className="field">
          <label htmlFor="username">اسم المستخدم</label>
          <input id="username" name="username" className="input" dir="ltr" required />
        </div>
        <div className="field">
          <label htmlFor="password">كلمة المرور</label>
          <input id="password" name="password" className="input" type="password" required />
        </div>
        <button className="btn primary" type="submit">
          دخول
        </button>
      </form>
      <p className="muted small">
        لا تملك حسابًا؟ <Link href="/signup">أنشئ حسابًا</Link>
      </p>
      <p className="muted small">حساب تجريبي: amina أو youssef، وكلمة المرور demo1234</p>
    </div>
  );
}
