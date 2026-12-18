import { text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
const domains = ["phone", "camera", "code", "invoice"] as const;
// Indices are from the fixed local domain tuple, never request-controlled keys.
/* eslint-disable security/detect-object-injection */
export function SolutionArtwork({
  domain = "all",
  locale = "en",
}: {
  domain?: "all" | (typeof domains)[number];
  locale?: Locale;
}) {
  const names =
    locale === "ar"
      ? [
          "الاتصالات السحابية",
          "المراقبة المرئية",
          "حلول البرمجيات",
          "الفوترة الرقمية",
        ]
      : [
          "Cloud communication",
          "Video surveillance",
          "Custom software",
          "Digital invoicing",
        ];
  return (
    <figure
      className={`solution-artwork artwork-${domain}`}
      aria-label={text(
        locale,
        "Original concept diagram of connected business solutions; no live data",
        "تصور أصلي لحلول الأعمال المتصلة دون بيانات مباشرة",
      )}
    >
      <div className="artwork-topline">
        <span className="artwork-live-dot" />
        {text(locale, "CONNECTED BY DESIGN", "ترابط يبدأ من التصميم")}
        <span>MYRLINK / 01</span>
      </div>
      {domain === "all" ? (
        <div className="solution-network">
          <svg
            className="network-lines"
            viewBox="0 0 600 400"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M120 85H210Q240 85 240 120V200H360V120Q360 85 390 85H480M120 315H210Q240 315 240 280V200M360 200V280Q360 315 390 315H480" />
          </svg>
          <div className="network-hub">
            <span className="hub-symbol">M</span>
            <strong>MYRLINK</strong>
            <small>
              {text(locale, "Your business, together", "أعمالك، مترابطة")}
            </small>
          </div>
          {domains.map((d, i) => (
            <div key={d} className={`network-node node-${d}`}>
              <span className="node-icon">
                <Icon name={d} />
              </span>
              <strong>{names[i]}</strong>
              <span className="node-bars">
                <i />
                <i />
                <i />
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="domain-illustration">
          <div className="domain-icon">
            <Icon name={domain} />
          </div>
          {domain === "phone" ? (
            <div className="voice-route">
              <span>01</span>
              <i />
              <span>02</span>
              <i />
              <span>03</span>
            </div>
          ) : domain === "camera" ? (
            <div className="camera-tiles">
              {[0, 1, 2, 3].map((n) => (
                <span key={n}>
                  <i />
                  <b />
                </span>
              ))}
            </div>
          ) : domain === "code" ? (
            <div className="code-lines">
              {[0, 1, 2, 3, 4].map((n) => (
                <span key={n}>
                  <i />
                  <b />
                </span>
              ))}
            </div>
          ) : (
            <div className="invoice-paper">
              <span />
              <span />
              <hr />
              <span />
              <span />
              <hr />
              <b>
                <Icon name="check" />
              </b>
            </div>
          )}
        </div>
      )}
      <figcaption>
        {text(
          locale,
          "Concept illustration · Scope agreed before implementation",
          "رسم توضيحي · يُحدد النطاق قبل التنفيذ",
        )}
      </figcaption>
    </figure>
  );
}
