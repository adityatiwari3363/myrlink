"use client";

import { useMemo, useState } from "react";
import { text, type Locale } from "@/lib/i18n";
import styles from "./PbxDashboard.module.css";

const outcomes = [
  { key: "answered", value: 78, color: "#3154d8" },
  { key: "missed", value: 12, color: "#e7ad32" },
  { key: "abandoned", value: 6, color: "#ed795f" },
  { key: "voicemail", value: 4, color: "#7c8ca8" },
] as const;

const queues = [
  { name: "Sales", waiting: 2, longest: "00:21", sla: 92 },
  { name: "Support", waiting: 5, longest: "01:12", sla: 81 },
  { name: "Billing", waiting: 1, longest: "00:09", sla: 95 },
  { name: "Collections", waiting: 7, longest: "02:34", sla: 68 },
] as const;

function label(locale: Locale, en: string, ar: string) {
  return text(locale, en, ar);
}

export function PbxDashboard({ locale = "en" }: { locale?: Locale }) {
  const [extensions, setExtensions] = useState(100);
  const [concurrency, setConcurrency] = useState(12);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const estimate = useMemo(() => {
    const calls = Math.round((extensions * concurrency) / 100);
    return { calls, bandwidth: (calls * 87.2) / 1000 };
  }, [extensions, concurrency]);

  function refreshPreview() {
    setLastUpdated(new Date());
  }

  const metrics = [
    [label(locale, "Active calls", "المكالمات النشطة"), "14", label(locale, "sample snapshot", "لقطة توضيحية")],
    [label(locale, "Registered endpoints", "الأجهزة المسجلة"), "248 / 260", "95%"],
    [label(locale, "Trunks online", "الخطوط المتصلة"), "4 / 4", label(locale, "sample snapshot", "لقطة توضيحية")],
    [label(locale, "Queue waiting", "انتظار الطوابير"), "3", label(locale, "longest 00:38", "الأطول 00:38")],
  ];

  return (
    <div className={styles.dashboard}>
      <div className={styles.topline}>
        <div>
          <span className={styles.eyebrow}>{label(locale, "INTERACTIVE PREVIEW", "معاينة تفاعلية")}</span>
          <h3>{label(locale, "Operations dashboard preview", "معاينة لوحة العمليات")}</h3>
          <p>{label(locale, "Proposal sample data only. This preview is not connected to a MYRLINK PBX.", "بيانات توضيحية من العرض فقط. هذه المعاينة غير متصلة بمقسم MYRLINK.")}</p>
        </div>
        <button className={styles.refresh} type="button" onClick={refreshPreview}>
          <span aria-hidden="true">↻</span> {label(locale, "Refresh sample preview", "تحديث المعاينة التوضيحية")}
        </button>
      </div>
      {lastUpdated && (
        <p className={styles.updated} aria-live="polite">
          {label(locale, "Preview refreshed", "تم تحديث المعاينة")} · {lastUpdated.toLocaleTimeString(locale === "ar" ? "ar-SA" : "en", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </p>
      )}
      <div className={styles.metricGrid}>
        {metrics.map(([title, value, note]) => (
          <article className={styles.metric} key={title}>
            <span>{title}</span><strong>{value}</strong><small>{note}</small>
          </article>
        ))}
      </div>
      <div className={styles.visualGrid}>
        <section className={styles.panel} aria-labelledby="pbx-outcomes-title">
          <div className={styles.panelHeading}>
            <div><h4 id="pbx-outcomes-title">{label(locale, "Example call outcomes", "مثال على نتائج المكالمات")}</h4><p>{label(locale, "Typical daily pattern in the proposal", "النمط اليومي التوضيحي في العرض")}</p></div>
            <span className={styles.sampleTag}>{label(locale, "SAMPLE", "عينة")}</span>
          </div>
          <div className={styles.outcomeChart} role="img" aria-label={label(locale, "Illustrative call outcomes: 78 percent answered, 12 percent missed, 6 percent abandoned, 4 percent voicemail", "نتائج توضيحية: ٧٨٪ تمت الإجابة، ١٢٪ فائتة، ٦٪ متروكة، ٤٪ بريد صوتي")}>
            {outcomes.map((item) => (
              <div key={item.key} className={styles.outcomeRow}>
                <span>{label(locale, item.key[0].toUpperCase() + item.key.slice(1), ({ answered: "تمت الإجابة", missed: "فائتة", abandoned: "متروكة", voicemail: "بريد صوتي" } as const)[item.key])}</span>
                <div className={styles.barTrack}><span style={{ width: `${item.value}%`, backgroundColor: item.color }} /></div>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </section>
        <section className={styles.panel} aria-labelledby="pbx-queues-title">
          <div className={styles.panelHeading}>
            <div><h4 id="pbx-queues-title">{label(locale, "Contact-centre queue sample", "عينة طوابير مركز الاتصال")}</h4><p>{label(locale, "Waiting, longest wait and service level", "الانتظار وأطول مدة ومستوى الخدمة")}</p></div>
            <span className={styles.sampleTag}>{label(locale, "SAMPLE", "عينة")}</span>
          </div>
          <div className={styles.queueList}>
            {queues.map((queue) => (
              <div className={styles.queueRow} key={queue.name}>
                <strong>{label(locale, queue.name, ({ Sales: "المبيعات", Support: "الدعم", Billing: "الفوترة", Collections: "التحصيل" } as const)[queue.name])}</strong>
                <span>{queue.waiting} {label(locale, "waiting", "بانتظار الرد")}</span>
                <span>{queue.longest}</span>
                <div className={styles.sla}><span style={{ width: `${queue.sla}%` }} /></div>
                <b>{queue.sla}%</b>
              </div>
            ))}
          </div>
          <p className={styles.footnote}>{label(locale, "Illustrative service-level target: 80% answered within 20 seconds.", "هدف مستوى الخدمة التوضيحي: الرد على ٨٠٪ خلال ٢٠ ثانية.")}</p>
          <p className={styles.footnote}>{label(locale, "The proposal lists a 7-day service-level view, with its chart values shown as illustrative sample data.", "يعرض العرض مستوى الخدمة لسبعة أيام، وتبقى قيم الرسم التوضيحي عينات فقط.")}</p>
        </section>
      </div>
      <section className={`${styles.panel} ${styles.calculator}`} aria-labelledby="pbx-sizing-title">
        <div className={styles.panelHeading}>
          <div><span className={styles.eyebrow}>{label(locale, "CAPACITY PLANNER", "مخطط السعة")}</span><h4 id="pbx-sizing-title">{label(locale, "Explore an indicative busy-hour size", "استكشف تقدير السعة خلال ساعة الذروة")}</h4><p>{label(locale, "Adjust the inputs to update the chart. The proposal recommends 10–15% concurrency for offices and 20% headroom.", "غيّر المدخلات لتحديث الرسم. يوصي العرض بتزامن ١٠–١٥٪ للمكاتب وهامش سعة ٢٠٪.")}</p></div>
          <span className={styles.sampleTag}>{label(locale, "ESTIMATE", "تقديري")}</span>
        </div>
        <div className={styles.calculatorBody}>
          <div className={styles.controls}>
            <label>{label(locale, "Extensions", "التحويلات")}<output>{extensions.toLocaleString(locale === "ar" ? "ar-SA" : "en")}</output>
              <input type="range" min="50" max="6000" step="50" value={extensions} onChange={(event) => setExtensions(Number(event.target.value))} />
            </label>
            <label>{label(locale, "Busy-hour concurrency", "التزامن خلال ساعة الذروة")}<output>{concurrency}%</output>
              <input type="range" min="10" max="15" step="1" value={concurrency} onChange={(event) => setConcurrency(Number(event.target.value))} />
            </label>
            <div className={styles.estimateOutput}>
              <span>{label(locale, "Estimated concurrent calls", "المكالمات المتزامنة المقدرة")}</span><strong>{estimate.calls.toLocaleString(locale === "ar" ? "ar-SA" : "en")}</strong>
              <span>{label(locale, "G.711 bandwidth per direction, including 20% headroom", "نطاق G.711 لكل اتجاه مع هامش ٢٠٪")}</span><strong>{(estimate.bandwidth * 1.2).toFixed(1)} Mbps</strong>
            </div>
          </div>
          <div className={styles.capacityChart} role="img" aria-label={label(locale, `At ${extensions} extensions and ${concurrency} percent concurrency, estimated ${estimate.calls} concurrent calls, with ${(estimate.bandwidth * 1.2).toFixed(1)} Mbps in each direction including headroom`, `عند ${extensions} تحويلة وتزامن ${concurrency}٪، التقدير ${estimate.calls} مكالمة متزامنة ونطاق ${(estimate.bandwidth * 1.2).toFixed(1)} ميغابت/ث لكل اتجاه مع الهامش`)}>
            <div className={styles.chartScale}><span>0</span><span>1,500</span><span>3,000</span><span>4,500</span><span>6,000</span></div>
            <div className={styles.capacityTrack}><span style={{ width: `${(extensions / 6000) * 100}%` }} /></div>
            <div className={styles.chartLabels}><span>{label(locale, "Current selection", "التحديد الحالي")}</span><strong>{extensions.toLocaleString(locale === "ar" ? "ar-SA" : "en")} / 6,000</strong></div>
            <div className={styles.referenceBand}><span />{label(locale, "Proposal design target: 6,000 extensions; 600–900 peak calls at 10–15% concurrency", "هدف التصميم في العرض: ٦٬٠٠٠ تحويلة و٦٠٠–٩٠٠ مكالمة ذروة عند تزامن ١٠–١٥٪")}</div>
          </div>
        </div>
        <p className={styles.footnote}>{label(locale, "Planning estimate only. Uses the proposal’s indicative 87.2 kbps per G.711 call and 20% headroom; actual requirements depend on codecs, VPN overhead, recording, transcoding, conferencing and the tested deployment.", "تقدير تخطيطي فقط، باستخدام ٨٧٫٢ كيلوبت/ثانية للمكالمة وهامش ٢٠٪. تختلف المتطلبات الفعلية بحسب الترميز والشبكة والتسجيل والاختبار.")}</p>
      </section>
    </div>
  );
}
