"use client";
import { useState } from "react";
import Link from "next/link";
import {
  projectOptions,
  serializeProjectPlan,
  briefFromPlan,
  type ProjectPlan,
} from "@/lib/planning";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
export function ProjectBriefBuilder({ locale = "en" }: { locale?: Locale }) {
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState<ProjectPlan>({
    platform: "web",
    focus: "automation",
    approach: "phased",
  });
  const t = (en: string, ar: string) => text(locale, en, ar);
  const steps = [
    {
      key: "platform",
      title: t("What are you building?", "ما الذي تريد تطويره؟"),
      label: t("Application", "التطبيق"),
    },
    {
      key: "focus",
      title: t("What should it improve first?", "ما الأولوية للتحسين؟"),
      label: t("Priority", "الأولوية"),
    },
    {
      key: "approach",
      title: t("How would you like to start?", "كيف ترغب في البدء؟"),
      label: t("Approach", "المنهج"),
    },
  ] as const;
  const current = steps.at(step)!;
  // The option key and update field come only from the fixed steps above.
  const options = projectOptions[current.key];
  const selectedValue =
    current.key === "platform"
      ? plan.platform
      : current.key === "focus"
        ? plan.focus
        : plan.approach;
  const encoded = serializeProjectPlan(plan);
  const brief = briefFromPlan(encoded, "custom-software", locale);
  return (
    <section
      className="section container project-builder-section"
      id="project-planner"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {t("TURN THE IDEA INTO A BRIEF", "حوّل الفكرة إلى ملخص")}
          </span>
          <h2>
            {t(
              "Your project starts taking shape here.",
              "مشروعك يبدأ بالتبلور هنا.",
            )}
          </h2>
        </div>
        <p>
          {t(
            "Choose a starting point. Your selections prepare an editable enquiry, not a price or delivery commitment.",
            "اختر نقطة البداية لإعداد استفسار قابل للتعديل، وليس عرض سعر أو التزاماً بموعد تسليم.",
          )}
        </p>
      </div>
      <div className="project-builder">
        <div className="brief-controls">
          <nav
            className="brief-step-nav"
            aria-label={t("Project brief steps", "خطوات ملخص المشروع")}
          >
            {steps.map((item, index) => (
              <button
                type="button"
                key={item.key}
                aria-current={step === index ? "step" : undefined}
                onClick={() => setStep(index)}
              >
                <span>0{index + 1}</span>
                {item.label}
              </button>
            ))}
          </nav>
          <fieldset>
            <legend>{current.title}</legend>
            {options.map((option) => (
              <label className="brief-choice" key={option.value}>
                <input
                  type="radio"
                  name={current.key}
                  value={option.value}
                  checked={selectedValue === option.value}
                  onChange={() =>
                    setPlan({ ...plan, [current.key]: option.value })
                  }
                />
                <span>{t(option.en, option.ar)}</span>
                <Icon name="check" />
              </label>
            ))}
          </fieldset>
          <div className="brief-navigation">
            <button
              type="button"
              className="text-button"
              disabled={step === 0}
              onClick={() => setStep(Math.max(0, step - 1))}
            >
              {t("Previous", "السابق")}
            </button>
            {step < 2 ? (
              <button
                type="button"
                className="button"
                onClick={() => setStep(Math.min(2, step + 1))}
              >
                {t("Next step", "الخطوة التالية")}
                <Icon name="arrow" />
              </button>
            ) : (
              <span className="brief-ready">
                <Icon name="check" />
                {t("Ready to review your enquiry", "جاهز لمراجعة استفسارك")}
              </span>
            )}
          </div>
        </div>
        <aside className="brief-preview">
          <span className="eyebrow">
            {t("YOUR STARTING BRIEF", "ملخصك الأولي")}
          </span>
          <h3>
            {t(
              "A clearer conversation, from the start.",
              "محادثة أوضح منذ البداية.",
            )}
          </h3>
          <p className="brief-preview-text" aria-live="polite">
            {brief}
          </p>
          <Link
            className="button"
            href={localizedPath(
              "/contact?product=custom-software&plan=" +
                encodeURIComponent(encoded),
              locale,
            )}
          >
            {t("Use this brief in my enquiry", "استخدم الملخص في استفساري")}
            <Icon name="arrow" />
          </Link>
          <p className="form-note">
            {t(
              "No details are sent until you review and submit the contact form.",
              "لن ترسل أي بيانات قبل مراجعة نموذج التواصل وإرساله.",
            )}
          </p>
        </aside>
      </div>
    </section>
  );
}
