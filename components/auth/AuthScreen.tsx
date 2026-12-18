import { AccountForm } from "./AccountForm";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { loadSession } from "@/lib/auth/session";
import { authConfig } from "@/lib/auth/config";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { SolutionArtwork } from "../SolutionArtwork";

export type AuthKind =
  | "login"
  | "register"
  | "forgot-password"
  | "reset-password"
  | "verify-email"
  | "unauthorized";
const countryCodes =
  "SA AE BH KW OM QA JO EG IN PK BD LK NP PH ID MY SG GB US CA AU DE FR IT ES NL CH SE NO DK FI TR ZA NG KE MA TN DZ NZ JP KR CN BR MX AR CL IE PT GR AT BE PL CZ RO HU UA TH VN HK TW".split(
    " ",
  );
export async function AuthScreen({
  kind,
  locale = "en",
  error = false,
  notice,
}: {
  kind: AuthKind;
  locale?: Locale;
  error?: boolean;
  notice?: "expired" | "recovered" | "loggedOut";
}) {
  const t = (en: string, ar: string) => text(locale, en, ar);
  const href = (path: string) => localizedPath(path, locale);
  let session = null;
  try {
    session = await loadSession();
  } catch {
    /* Fail closed and offer retry without exposing configuration. */
  }
  let configured = true;
  try {
    authConfig();
  } catch {
    configured = false;
  }
  const registration = kind === "register";
  const recovery = kind === "forgot-password" || kind === "reset-password";
  const title = registration
    ? t("Your next chapter starts here.", "ابدأ الخطوة التالية لأعمالك.")
    : recovery
      ? t("Get back to your workspace", "استعد الوصول إلى مساحة عملك")
      : kind === "verify-email"
        ? t("Verify your business email", "تحقق من بريدك الإلكتروني")
        : kind === "unauthorized"
          ? t("Access is restricted", "الوصول مقيد")
          : t("A clearer start to your working day.", "بداية أوضح ليوم عملك.");
  const endpoint = `/api/v1/auth/login?locale=${locale}${registration ? "&intent=register" : recovery ? "&intent=recover" : ""}`;
  const countries = new Intl.DisplayNames([locale], { type: "region" });
  return (
    <section className="auth-page container">
      <aside className="auth-introduction">
        <span className="eyebrow">
          {t("MYRLINK / YOUR COMPANY, CONNECTED", "MYRLINK / شركتك، مترابطة")}
        </span>
        <h1>{title}</h1>
        <p>
          {t(
            "One company account. Clear permissions. A workspace built around your team and your next step.",
            "حساب واحد للشركة. صلاحيات واضحة. ومساحة عمل تناسب فريقك وخطوتك التالية.",
          )}
        </p>
        <ol className="auth-steps">
          <li>
            <span>01</span>
            <div>
              <strong>{t("Verify your identity", "تحقق من هويتك")}</strong>
              <p>
                {t(
                  "Secure sign-in, verified email and two-step verification.",
                  "تسجيل دخول آمن وبريد موثق وتحقق بخطوتين.",
                )}
              </p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>{t("Set up your company", "أعدّ شركتك")}</strong>
              <p>
                {t(
                  "A separate workspace with access based on your role.",
                  "مساحة مستقلة بصلاحيات تناسب دورك.",
                )}
              </p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>
                {t("See your next step", "اطّلع على الخطوة التالية")}
              </strong>
              <p>
                {t(
                  "Your company dashboard clearly shows what is connected.",
                  "تعرض لوحة شركتك بوضوح الخدمات المتصلة.",
                )}
              </p>
            </div>
          </li>
        </ol>
        <div className="auth-artwork">
          <SolutionArtwork domain="phone" locale={locale} />
        </div>
        <Link className="text-link" href={href("/")}>
          {t("Back to the website", "العودة إلى الموقع")} →
        </Link>
      </aside>
      <div className="auth-card">
        <BrandLogo />
        <h2>
          {registration
            ? session
              ? t("Company details", "بيانات الشركة")
              : t("Start with a secure account", "ابدأ بحساب آمن")
            : recovery
              ? t("Secure account recovery", "استعادة الحساب بأمان")
              : kind === "verify-email"
                ? t("Check your inbox", "تحقق من صندوق الوارد")
                : kind === "unauthorized"
                  ? t("Your permission matters", "الصلاحية مطلوبة")
                  : t("Sign in to your workspace", "سجّل الدخول إلى مساحة عملك")}
        </h2>
        {notice && (
          <p className="notice" role="status">
            {notice === "expired"
              ? t(
                  "Your session has expired. Please sign in again.",
                  "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً.",
                )
              : notice === "recovered"
                ? t(
                    "Your password has been updated. Sign in again with your authenticator.",
                    "تم تحديث كلمة المرور. سجّل الدخول مجدداً باستخدام أداة التحقق.",
                  )
                : t("You are signed out.", "تم تسجيل الخروج.")}
          </p>
        )}
        {error && (
          <p className="notice" role="alert">
            {t(
              "We could not complete that request. Check your details or restart secure sign-in.",
              "تعذر إكمال الطلب. تحقق من بياناتك أو أعد بدء تسجيل الدخول الآمن.",
            )}
          </p>
        )}
        {!configured && (
          <p className="notice" role="status">
            {t(
              "Secure account services are not configured yet. Please try again later.",
              "لم تُهيأ خدمات الحساب الآمن بعد. يرجى المحاولة لاحقاً.",
            )}
          </p>
        )}
        {registration && session ? (
          <>
            <p className="auth-verified">
              ✓ {t("Verified business email", "بريد عمل موثق")}:{" "}
              {session.data.email}
            </p>
            <AccountForm
              action="/api/v1/onboarding/company"
              label={t("Create company workspace", "إنشاء مساحة عمل الشركة")}
              pendingLabel={t("Creating workspace…", "جارٍ إنشاء مساحة العمل…")}
            >
              <input type="hidden" name="csrf" value={session.data.csrf} />
              <label>
                {t("Full name", "الاسم الكامل")}
                <input value={session.data.name} readOnly autoComplete="name" />
              </label>
              <label>
                {t("Company name", "اسم الشركة")}
                <input
                  name="companyName"
                  required
                  minLength={2}
                  maxLength={160}
                  autoComplete="organization"
                />
              </label>
              <label>
                {t("Country", "الدولة")}
                <select name="country" defaultValue="SA">
                  {countryCodes.map((code) => (
                    <option key={code} value={code}>
                      {countries.of(code)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t(
                  "Business phone with country code",
                  "هاتف العمل مع رمز الدولة",
                )}
                <input
                  type="tel"
                  name="phone"
                  defaultValue="+966"
                  pattern="\+[1-9][0-9]{7,14}"
                  required
                  maxLength={16}
                  autoComplete="tel"
                  dir="ltr"
                />
                <small>
                  {t(
                    "Use international format, for example +966501234567.",
                    "استخدم الصيغة الدولية مثل +966501234567.",
                  )}
                </small>
              </label>
              <label>
                {t("Company time zone", "المنطقة الزمنية للشركة")}
                <select name="timeZone" defaultValue="Asia/Riyadh">
                  {Intl.supportedValuesOf("timeZone").map((zone) => (
                    <option key={zone}>{zone}</option>
                  ))}
                </select>
              </label>
              <label className="auth-consent">
                <input type="checkbox" name="consent" required />
                <span>
                  {t("I accept the", "أوافق على")}{" "}
                  <Link href={href("/terms")}>{t("Terms", "الشروط")}</Link>{" "}
                  {t("and", "و")}{" "}
                  <Link href={href("/privacy-policy")}>
                    {t("Privacy Policy", "سياسة الخصوصية")}
                  </Link>
                  .
                </span>
              </label>
            </AccountForm>
          </>
        ) : (
          <>
            <p>
              {registration
                ? t(
                    "Create your personal sign-in first. We will verify your email and set up two-step verification before registering your company.",
                    "أنشئ بيانات الدخول أولاً. نتحقق من بريدك ونعد التحقق بخطوتين قبل تسجيل الشركة.",
                  )
                : recovery
                  ? t(
                      "Continue to our secure sign-in service and choose “Forgot password?”. A single-use recovery link will be sent if the account is eligible.",
                      "تابع إلى خدمة الدخول الآمن واختر «نسيت كلمة المرور؟». يُرسل رابط استعادة للاستخدام مرة واحدة إذا كان الحساب مؤهلاً.",
                    )
                  : kind === "verify-email"
                    ? t(
                        "Open the verification link sent by our secure account service. It expires and can only be used once. Restart sign-in to request a new link.",
                        "افتح رابط التحقق المرسل من خدمة الحساب الآمن. الرابط محدود المدة ويستخدم مرة واحدة. أعد تسجيل الدخول لطلب رابط جديد.",
                      )
                    : kind === "unauthorized"
                      ? t(
                          "This account does not have permission for that workspace. Sign in with the correct account or contact your company owner.",
                          "لا يملك هذا الحساب صلاحية لهذه المساحة. استخدم الحساب الصحيح أو تواصل مع مالك الشركة.",
                        )
                      : t(
                          "Use your business email to access your company workspace. Continue to sign in with your password and authenticator.",
                          "استخدم بريد عملك للوصول إلى مساحة شركتك. تابع لتسجيل الدخول بكلمة المرور وأداة التحقق.",
                        )}
            </p>
            {configured ? (
              <a className="button auth-primary" href={endpoint}>
                {registration
                  ? t("Create secure account", "إنشاء حساب آمن")
                  : recovery
                    ? t("Continue to secure recovery", "متابعة استعادة الحساب")
                    : t("Sign in securely", "تسجيل الدخول بأمان")}{" "}
                →
              </a>
            ) : (
              <button className="button auth-primary" disabled>
                {t("Account services unavailable", "خدمات الحساب غير متاحة")}
              </button>
            )}
            <p className="auth-security-note">
              {t(
                "Your password stays with our identity service. It is never saved in browser storage.",
                "تبقى كلمة المرور لدى خدمة الهوية ولا تُحفظ في تخزين المتصفح.",
              )}
            </p>
          </>
        )}
        <div className="auth-links">
          {kind === "login" ? (
            <>
              <Link href={href("/forgot-password")}>
                {t("Forgot password?", "نسيت كلمة المرور؟")}
              </Link>
              <Link href={href("/register")}>
                {t("Create an account", "إنشاء حساب")}
              </Link>
            </>
          ) : (
            <Link href={href("/login")}>
              {t("Already have an account? Sign in", "لديك حساب؟ سجّل الدخول")}
            </Link>
          )}
          {session && (
            <Link href={href("/dashboard")}>
              {t("Open dashboard", "فتح لوحة التحكم")}
            </Link>
          )}
        </div>
        <div className="auth-language">
          <Link href={"/" + kind} lang="en">
            English
          </Link>
          <span aria-hidden="true"> / </span>
          <Link href={"/ar/" + kind} lang="ar-SA">
            العربية
          </Link>
        </div>
        <p className="auth-legal">
          {t("By continuing, review our", "بالمتابعة، اطلع على")}{" "}
          <Link href={href("/terms")}>
            {t("Terms of Service", "شروط الخدمة")}
          </Link>{" "}
          {t("and", "و")}{" "}
          <Link href={href("/privacy-policy")}>
            {t("Privacy Policy", "سياسة الخصوصية")}
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
