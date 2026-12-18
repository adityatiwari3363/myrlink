"use client";
import { useState } from "react";
import Link from "next/link";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
const teams = [
  { id: "sales", key: "1", en: "Sales team", ar: "فريق المبيعات" },
  { id: "support", key: "2", en: "Support team", ar: "فريق الدعم" },
  { id: "reception", key: "0", en: "Reception", ar: "الاستقبال" },
] as const;
export function CallRoutingDemo({ locale = "en" }: { locale?: Locale }) {
  const [started, setStarted] = useState(false);
  const [team, setTeam] = useState<string | null>(null);
  const t = (en: string, ar: string) => text(locale, en, ar);
  const selected = teams.find((item) => item.id === team);
  return (
    <section className="section container routing-section" id="try-routing">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {t("TRY THE CALL FLOW", "جرّب مسار المكالمة")}
          </span>
          <h2>
            {t(
              "One call. The right destination.",
              "مكالمة واحدة، إلى الوجهة المناسبة.",
            )}
          </h2>
        </div>
        <p>
          {t(
            "Explore a simple IVR routing concept. This sandbox does not place or receive real calls.",
            "استكشف تصوراً مبسطاً لتوجيه المكالمات. هذا العرض لا يجري مكالمات فعلية أو يستقبلها.",
          )}
        </p>
      </div>
      <div
        className="routing-sandbox"
        role="region"
        aria-label={t("Call routing sandbox", "تجربة توجيه المكالمات")}
        onKeyDown={(event) => {
          if (!started) return;
          const match = teams.find((item) => item.key === event.key);
          if (match) {
            event.preventDefault();
            setTeam(match.id);
          }
        }}
      >
        <div className="routing-stage">
          <span className={`routing-node ${started ? "node-active" : ""}`}>
            <Icon name="phone" />
          </span>
          <div className={`routing-connector ${started ? "is-active" : ""}`} />
          <span
            className={`routing-node routing-hub ${started ? "node-active" : ""}`}
          >
            IVR
          </span>
          <div className={`routing-connector ${selected ? "is-active" : ""}`} />
          <span className={`routing-node ${selected ? "node-active" : ""}`}>
            <Icon name={selected ? "check" : "layers"} />
          </span>
        </div>
        <div className="routing-stage-labels">
          <span>{t("Incoming call", "مكالمة واردة")}</span>
          <span>{t("Your greeting", "رسالة الترحيب")}</span>
          <span>
            {selected
              ? t(selected.en, selected.ar)
              : t("Choose a team", "اختر الفريق")}
          </span>
        </div>
        <div className="routing-console">
          <div>
            <span className="eyebrow">
              {t("ROUTING PREVIEW", "معاينة التوجيه")}
            </span>
            <h3>
              {!started
                ? t("Ready to welcome a caller?", "هل أنت مستعد لاستقبال متصل؟")
                : selected
                  ? t(
                      `Routed to ${selected.en.toLowerCase()}`,
                      `تم التوجيه إلى ${selected.ar}`,
                    )
                  : t(
                      "“Welcome. How can we help?”",
                      "«مرحباً، كيف يمكننا مساعدتك؟»",
                    )}
            </h3>
            <p role="status" aria-live="polite">
              {!started
                ? t(
                    "Start the simulated call, then use the keypad to choose a destination.",
                    "ابدأ المكالمة التجريبية، ثم اختر الوجهة من لوحة الأرقام.",
                  )
                : selected
                  ? t(
                      "Simulated connection complete. Try another department or reset the flow.",
                      "اكتمل الاتصال التجريبي. يمكنك اختيار قسم آخر أو إعادة التجربة.",
                    )
                  : t(
                      "Press 1 for Sales, 2 for Support or 0 for Reception.",
                      "اضغط 1 للمبيعات أو 2 للدعم أو 0 للاستقبال.",
                    )}
            </p>
          </div>
          {!started ? (
            <button
              className="button"
              type="button"
              onClick={() => setStarted(true)}
            >
              {t("Start simulated call", "ابدأ مكالمة تجريبية")}
              <Icon name="phone" />
            </button>
          ) : (
            <div className="routing-keypad">
              {teams.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={team === item.id}
                  onClick={() => setTeam(item.id)}
                >
                  <strong>{item.key}</strong>
                  <span>{t(item.en, item.ar)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {started && (
          <div className="routing-footer">
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setStarted(false);
                setTeam(null);
              }}
            >
              {t("Reset call flow", "إعادة تعيين المسار")}
            </button>
            <Link
              className="text-link"
              href={localizedPath("/contact?product=ip-pbx", locale)}
            >
              {t("Plan your own call routing", "خطط لمسارات اتصالك")}
              <Icon name="arrow" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
