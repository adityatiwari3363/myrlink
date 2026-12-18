"use client";
import { useState } from "react";
import Link from "next/link";
import { estimateStorage } from "@/lib/planning";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
export function StorageCalculator({ locale = "en" }: { locale?: Locale }) {
  const [cameras, setCameras] = useState(8),
    [days, setDays] = useState(30),
    [bitrate, setBitrate] = useState(4),
    [hours, setHours] = useState(24);
  const t = (en: string, ar: string) => text(locale, en, ar);
  const format = (value: number, digits = 0) =>
    new Intl.NumberFormat(locale === "ar" ? "ar-SA" : "en", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  const estimate = estimateStorage({ cameras, days, bitrate, hours });
  const plan = ["storage", cameras, days, bitrate, hours].join(".");
  return (
    <section className="section container storage-planner" id="storage-planner">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {t("BUILD A RECORDING PLAN", "صمم خطة التسجيل")}
          </span>
          <h2>
            {t(
              "How much storage will you need?",
              "ما سعة التخزين التي تحتاجها؟",
            )}
          </h2>
        </div>
        <p>
          {t(
            "Adjust your assumptions and see the raw estimate update. Final equipment is sized after a site assessment.",
            "عدل افتراضاتك وتابع التقدير الأولي. تحدد الأجهزة النهائية بعد تقييم الموقع.",
          )}
        </p>
      </div>
      <div className="storage-calculator">
        <div className="storage-inputs">
          <div className="planner-presets">
            <span>{t("Try an example", "جرّب مثالاً")}</span>
            {[
              { en: "Small site", ar: "موقع صغير", n: 4, d: 7, b: 2 },
              { en: "Office", ar: "مكتب", n: 8, d: 14, b: 4 },
              { en: "Multiple areas", ar: "مناطق متعددة", n: 16, d: 30, b: 4 },
            ].map((p) => (
              <button
                type="button"
                key={p.en}
                onClick={() => {
                  setCameras(p.n);
                  setDays(p.d);
                  setBitrate(p.b);
                  setHours(24);
                }}
              >
                {t(p.en, p.ar)}
              </button>
            ))}
          </div>
          {[
            {
              id: "camera-count",
              label: t("Number of cameras", "عدد الكاميرات"),
              value: cameras,
              min: 1,
              max: 128,
              step: 1,
              set: setCameras,
              unit: "",
            },
            {
              id: "retention-days",
              label: t("Retention period", "مدة الاحتفاظ"),
              value: days,
              min: 1,
              max: 90,
              step: 1,
              set: setDays,
              unit: t("days", "يوماً"),
            },
            {
              id: "camera-bitrate",
              label: t("Bitrate per camera", "معدل البيانات لكل كاميرا"),
              value: bitrate,
              min: 0.5,
              max: 32,
              step: 0.5,
              set: setBitrate,
              unit: t("Mbps", "ميجابت/ثانية"),
            },
            {
              id: "recording-hours",
              label: t("Recording each day", "التسجيل يومياً"),
              value: hours,
              min: 1,
              max: 24,
              step: 1,
              set: setHours,
              unit: t("hours", "ساعة"),
            },
          ].map((field) => (
            <div className="range-field" key={field.id}>
              <div>
                <label htmlFor={field.id}>{field.label}</label>
                <output htmlFor={field.id}>
                  {format(field.value, field.step < 1 ? 1 : 0)} {field.unit}
                </output>
              </div>
              <input
                id={field.id}
                type="range"
                value={field.value}
                min={field.min}
                max={field.max}
                step={field.step}
                onChange={(event) =>
                  field.set(event.currentTarget.valueAsNumber)
                }
              />
            </div>
          ))}
        </div>
        <aside className="storage-result">
          <span className="eyebrow">
            {t("RAW STORAGE ESTIMATE", "تقدير التخزين الأولي")}
          </span>
          <div className="storage-total" role="status" aria-live="polite">
            <strong>{estimate ? format(estimate.totalTb, 2) : "—"}</strong>
            <span>{t("TB", "تيرابايت")}</span>
          </div>
          <p>{t("for your selected recording plan", "لخطة التسجيل المحددة")}</p>
          <dl>
            <div>
              <dt>{t("Data per day", "البيانات يومياً")}</dt>
              <dd>
                {estimate ? format(estimate.dailyGb, 1) : "—"}{" "}
                {t("GB", "جيجابايت")}
              </dd>
            </div>
            <div>
              <dt>{t("Cameras × days", "الكاميرات × الأيام")}</dt>
              <dd>
                {format(cameras)} × {format(days)}
              </dd>
            </div>
          </dl>
          <p className="form-note">
            {t(
              "Decimal units. Excludes audio, overhead, RAID, spare capacity and variations in scene or codec. This is a planning estimate, not a capacity guarantee.",
              "وحدات عشرية. لا يشمل الصوت أو النفقات الإضافية أو RAID أو السعة الاحتياطية أو اختلاف المشاهد والترميز. هذا تقدير تخطيطي وليس ضماناً للسعة.",
            )}
          </p>
          <Link
            className="button"
            href={localizedPath(
              "/contact?product=ip-cctv&plan=" + encodeURIComponent(plan),
              locale,
            )}
          >
            {t("Discuss this setup", "ناقش هذا التصميم")}
            <Icon name="arrow" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
