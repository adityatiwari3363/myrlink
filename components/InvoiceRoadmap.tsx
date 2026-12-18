"use client";
import { useState } from "react";
import Link from "next/link";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
const phases = [
  {
    en: "Discover",
    ar: "الاكتشاف",
    titleEn: "Start with the real billing workflow.",
    titleAr: "ابدأ بفهم دورة الفوترة الفعلية.",
    bodyEn:
      "Define who prepares quotes, who approves invoices and which reports the business needs. Jurisdiction-specific requirements must be reviewed before any compliance claim.",
    bodyAr:
      "حدد من يعد عروض الأسعار ومن يعتمد الفواتير وما التقارير المطلوبة. يجب مراجعة متطلبات كل جهة تنظيمية قبل أي ادعاء بالامتثال.",
    icon: "layers",
  },
  {
    en: "Build",
    ar: "البناء",
    titleEn: "Make the essentials clear.",
    titleAr: "اجعل الأساسيات واضحة.",
    bodyEn:
      "Planned core workflows cover quotes, invoices, document output and payment records. These are development intentions, not available features.",
    bodyAr:
      "تتضمن الخطط عروض الأسعار والفواتير والمستندات وسجلات المدفوعات. هذه نوايا تطوير وليست مميزات متاحة حالياً.",
    icon: "invoice",
  },
  {
    en: "Validate",
    ar: "التحقق",
    titleEn: "Check calculations, permissions and documents.",
    titleAr: "تحقق من الحسابات والصلاحيات والمستندات.",
    bodyEn:
      "Review totals, access controls and document output with synthetic test data. Live financial or customer records do not belong in this website demo.",
    bodyAr:
      "راجع المجاميع والصلاحيات والمستندات باستخدام بيانات تجريبية. لا تستخدم بيانات مالية أو سجلات عملاء فعلية في عرض الموقع.",
    icon: "check",
  },
  {
    en: "Release review",
    ar: "مراجعة الإطلاق",
    titleEn: "Confirm the details before launch.",
    titleAr: "أكد التفاصيل قبل الإطلاق.",
    bodyEn:
      "Availability, support terms and pricing must be confirmed before release. No launch date or product-access promise is made here.",
    bodyAr:
      "يجب تأكيد التوافر والدعم والأسعار قبل الإطلاق. لا يقدم هذا العرض موعداً أو وعداً بالوصول إلى المنتج.",
    icon: "code",
  },
] as const;
export function InvoiceRoadmap({ locale = "en" }: { locale?: Locale }) {
  const [active, setActive] = useState(0);
  const phase = phases.at(active)!;
  const t = (en: string, ar: string) => text(locale, en, ar);
  return (
    <section className="section container invoice-roadmap" id="process">
      <div className="roadmap-heading">
        <span className="pill">
          <span />
          {t("UNDER DEVELOPMENT", "قيد التطوير")}
        </span>
        <h2>
          {t(
            "Explore the direction. Help shape what’s next.",
            "استكشف الاتجاه وساهم في رسم الخطوة التالية.",
          )}
        </h2>
        <p>
          {t(
            "Select a planned stage to understand the approach. These stages are not a progress tracker or a committed schedule.",
            "اختر مرحلة مخططة لفهم المنهج. هذه المراحل ليست مؤشراً للإنجاز أو جدولاً زمنياً ملزماً.",
          )}
        </p>
      </div>
      <div
        className="roadmap-stage-buttons"
        role="group"
        aria-label={t("Planned development stages", "مراحل التطوير المخططة")}
      >
        {phases.map((p, index) => (
          <button
            type="button"
            key={p.en}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >
            <span>0{index + 1}</span>
            {t(p.en, p.ar)}
          </button>
        ))}
      </div>
      <div className="roadmap-detail" aria-live="polite">
        <span className="roadmap-icon">
          <Icon name={phase.icon} />
        </span>
        <div>
          <span className="eyebrow">
            {t("PLANNED STAGE", "مرحلة مخططة")} {active + 1}
          </span>
          <h3>{t(phase.titleEn, phase.titleAr)}</h3>
          <p>{t(phase.bodyEn, phase.bodyAr)}</p>
          <Link
            className="text-link"
            href={localizedPath("/contact?product=invoicing-system", locale)}
          >
            {t(
              "Share your invoicing requirements",
              "شارك متطلبات الفوترة لديك",
            )}
            <Icon name="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
