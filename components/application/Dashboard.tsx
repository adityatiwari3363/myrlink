import { AccountForm } from "@/components/auth/AccountForm";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { loadSession, platformFetch } from "@/lib/auth/session";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { BrandLogo } from "@/components/BrandLogo";
import { Preferences } from "@/components/Preferences";
import Link from "next/link";
type Company = {
  id: string;
  company_name: string;
  country: string;
  phone: string;
  time_zone: string;
  role: string;
};
type Profile = {
  user: { full_name: string; email: string };
  memberships: { id: string; company_name: string; role_name: string }[];
};
export async function Dashboard({ locale = "en" }: { locale?: Locale }) {
  const t = (en: string, ar: string) => text(locale, en, ar);
  const href = (p: string) => localizedPath(p, locale);
  let session = null;
  try {
    session = await loadSession();
  } catch {
    /* No authorization when storage/provider is unavailable. */
  }
  if (!session) redirect(href("/login") + "?expired=1");
  if (!session.data.tenantId) redirect(href("/register"));
  const [profileResponse, companyResponse] = await Promise.all([
    platformFetch(session.data, "/v1/auth/me"),
    platformFetch(session.data, "/v1/tenants/" + session.data.tenantId),
  ]);
  if (profileResponse.status === 401 || companyResponse.status === 401)
    redirect(href("/login") + "?expired=1");
  if (companyResponse.status === 404) redirect(href("/unauthorized"));
  if (!profileResponse.ok || !companyResponse.ok)
    return (
      <section className="section container">
        <h1>
          {t(
            "Workspace temporarily unavailable",
            "مساحة العمل غير متاحة مؤقتاً",
          )}
        </h1>
        <p>
          {t(
            "We could not load your company. Please try again.",
            "تعذر تحميل الشركة. يرجى المحاولة مجدداً.",
          )}
        </p>
        <Link className="button" href={href("/dashboard")}>
          {t("Try again", "حاول مجدداً")}
        </Link>
      </section>
    );
  const profile = (await profileResponse.json()) as Profile;
  const company = (await companyResponse.json()) as Company;
  const auditResponse = await platformFetch(
    session.data,
    "/v1/tenants/" + company.id + "/audit-logs?limit=10",
  );
  const logs = auditResponse.ok
    ? ((await auditResponse.json()) as {
        id: string;
        action: string;
        created_at: string;
      }[])
    : [];
  const editable = ["company_owner", "company_admin"].includes(company.role);
  const roleTitle =
    company.role === "company_owner"
      ? t("Company owner", "مالك الشركة")
      : company.role === "company_admin"
        ? t("Company admin", "مدير الشركة")
        : t("Read-only auditor", "مراجع للقراءة فقط");
  const actionTitle = (action: string) =>
    action === "company.created"
      ? t("Company created", "تم إنشاء الشركة")
      : action === "company.updated"
        ? t("Company details updated", "تم تحديث بيانات الشركة")
        : t("Account activity", "نشاط الحساب");
  const theme =
    (await cookies()).get("myrlink_theme")?.value === "dark" ? "dark" : "light";
  return (
    <div className="workspace">
      <header className="workspace-header">
        <Link href={href("/")} aria-label={t("MYRLINK home", "الرئيسية")}>
          <BrandLogo />
        </Link>
        <span className="workspace-label">
          {t("Company workspace", "مساحة عمل الشركة")}
        </span>
        <Preferences initialTheme={theme} />
        <form action="/api/v1/auth/logout" method="post">
          <input type="hidden" name="csrf" value={session.data.csrf} />
          <button className="text-button" type="submit">
            {t("Sign out", "تسجيل الخروج")}
          </button>
        </form>
      </header>
      <div className="workspace-body container">
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">{t("YOUR WORKSPACE", "مساحة عملك")}</span>
            <h1>{company.company_name}</h1>
            <p>
              {t("Welcome", "مرحباً")}، {profile.user.full_name}.{" "}
              <span className="role-badge">{roleTitle}</span>
            </p>
          </div>
          <form
            action="/api/v1/auth/tenant"
            method="post"
            className="tenant-switch"
          >
            <input type="hidden" name="csrf" value={session.data.csrf} />
            <label>
              {t("Company", "الشركة")}
              <select name="tenantId" defaultValue={company.id}>
                {profile.memberships.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.company_name}
                  </option>
                ))}
              </select>
            </label>
            <button className="text-button" type="submit">
              {t("Switch", "تبديل")}
            </button>
          </form>
        </div>
        <div className="workspace-status">
          <span className="status-dot" />
          <div>
            <strong>
              {t("Telephony is not connected", "الاتصالات غير متصلة")}
            </strong>
            <p>
              {t(
                "Your account and company are ready. PBX connectivity has not been configured.",
                "الحساب والشركة جاهزان. لم تُهيأ خدمة المقسم بعد.",
              )}
            </p>
          </div>
        </div>
        <section
          className="workspace-metrics"
          aria-label={t("Connection status", "حالة الاتصال")}
        >
          {[
            t("Active calls", "المكالمات النشطة"),
            t("Extensions", "التحويلات"),
            t("SIP trunks", "خطوط SIP"),
            t("Queue activity", "نشاط الطوابير"),
          ].map((label) => (
            <div key={label}>
              <h2>{label}</h2>
              <strong>—</strong>
              <p>{t("Not connected", "غير متصل")}</p>
            </div>
          ))}
        </section>
        <div className="workspace-grid">
          <section className="workspace-card">
            <h2>{t("Company profile", "ملف الشركة")}</h2>
            <dl>
              <dt>{t("Business email", "البريد الإلكتروني")}</dt>
              <dd>{profile.user.email}</dd>
              <dt>{t("Phone", "الهاتف")}</dt>
              <dd dir="ltr">{company.phone}</dd>
              <dt>{t("Time zone", "المنطقة الزمنية")}</dt>
              <dd>{company.time_zone}</dd>
            </dl>
            <AccountForm
              action="/api/v1/company"
              label={t("Save company details", "حفظ بيانات الشركة")}
              pendingLabel={t("Saving…", "جارٍ الحفظ…")}
              disabled={!editable}
            >
              <input type="hidden" name="csrf" value={session.data.csrf} />
              <label>
                {t("Company name", "اسم الشركة")}
                <input
                  name="companyName"
                  defaultValue={company.company_name}
                  required
                  minLength={2}
                  maxLength={160}
                  readOnly={!editable}
                />
              </label>

              {!editable && (
                <p>
                  {t(
                    "Your role has read-only access.",
                    "دورك يتيح القراءة فقط.",
                  )}
                </p>
              )}
            </AccountForm>
          </section>
          <section className="workspace-card">
            <h2>{t("Recent account activity", "نشاط الحساب الأخير")}</h2>
            {logs.length ? (
              <ol className="activity-list">
                {logs.map((log) => (
                  <li key={log.id}>
                    <span>{actionTitle(log.action)}</span>
                    <time dateTime={log.created_at}>
                      {new Intl.DateTimeFormat(
                        locale === "ar" ? "ar-SA" : "en",
                        {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: company.time_zone,
                        },
                      ).format(new Date(log.created_at))}
                    </time>
                  </li>
                ))}
              </ol>
            ) : (
              <p>
                {t(
                  "No account activity is available.",
                  "لا يتوفر نشاط للحساب.",
                )}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
