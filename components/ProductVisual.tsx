import { text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
import { MotionControl } from "./Preferences";
import { siteConfig } from "@/lib/siteConfig";
export function ProductVisual({
  slug,
  locale = "en",
  active = 0,
}: {
  slug: string;
  locale?: Locale;
  active?: number;
}) {
  const phone = slug === "ip-pbx",
    camera = slug === "ip-cctv",
    code = slug === "custom-software";
  return (
    <figure
      className={`product-visual visual-${phone ? "phone" : camera ? "camera" : code ? "code" : "invoice"}`}
      aria-label={text(
        locale,
        "Animated concept illustration; no customer data or live connections.",
        "تصور متحرك توضيحي دون بيانات عملاء أو اتصالات مباشرة.",
      )}
    >
      <div className="visual-orbit orbit-a" />
      <div className="visual-orbit orbit-b" />
      <div className="sticker sticker-one">
        <Icon
          name={phone ? "phone" : camera ? "camera" : code ? "code" : "invoice"}
        />
      </div>
      <div className="sticker sticker-two">
        <Icon name="layers" />
      </div>
      <div className="sticker sticker-three">
        <Icon name="check" />
      </div>
      <div className="visual-dashboard">
        <div className="dashboard-bar">
          <span className="window-dots">
            <i />
            <i />
            <i />
          </span>
          <span>
            {phone
              ? `${siteConfig.shortName.toUpperCase()} / ${text(locale, "IP-PBX", "المقسم الهاتفي")}`
              : camera
                ? `${siteConfig.shortName.toUpperCase()} / ${text(locale, "IP CCTV", "كاميرات IP")}`
                : code
                  ? `${siteConfig.shortName.toUpperCase()} / ${text(locale, "SOFTWARE", "البرمجيات")}`
                  : `${siteConfig.shortName.toUpperCase()} / ${text(locale, "INVOICING", "الفوترة")}`}
          </span>
          <span className="demo-indicator">
            {text(locale, "CONCEPT", "تصور")}
          </span>
        </div>
        <div className="dashboard-content">
          <aside className="dashboard-sidebar">
            <span className="dashboard-brand-symbol">
              <span className="myrlink-mini-mark" aria-hidden="true">M</span>
            </span>
            <i />
            <i />
            <i />
            <i />
          </aside>
          <div className="dashboard-main">
            <div className="dashboard-greeting">
              <span>
                {text(
                  locale,
                  phone
                    ? "Your team. Connected."
                    : camera
                      ? "A clearer perspective."
                      : code
                        ? "Built around your workflow."
                        : "A little less admin.",
                  phone
                    ? "فريقك، على اتصال."
                    : camera
                      ? "رؤية أكثر وضوحاً."
                      : code
                        ? "مصمم لسير عملك."
                        : "إدارة أبسط.",
                )}
              </span>
              <Icon
                name={
                  phone
                    ? "phone"
                    : camera
                      ? "camera"
                      : code
                        ? "code"
                        : "invoice"
                }
              />
            </div>
            {phone ? (
              <>
                <div className="call-flow-visual">
                  <span className="call-source">
                    <Icon name="phone" />
                  </span>
                  <span className="call-line" />
                  <span className="call-center">IP-PBX</span>
                  <span className="call-line" />
                  <span className="call-destinations">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
                <div className="visual-mini-cards">
                  {[
                    text(locale, "Call routing", "توجيه المكالمات"),
                    text(locale, "Team extensions", "التحويلات"),
                    text(locale, "Call reports", "تقارير الاتصال"),
                  ].map((label, index) => (
                    <div
                      key={label}
                      className={active % 3 === index ? "is-current" : ""}
                    >
                      <Icon
                        name={
                          index === 0
                            ? "phone"
                            : index === 1
                              ? "layers"
                              : "check"
                        }
                      />
                      <span>{label}</span>
                      <i />
                    </div>
                  ))}
                </div>
                <div className="activity-lines">
                  <i />
                  <i />
                  <i />
                </div>
              </>
            ) : camera ? (
              <>
                <div className="camera-feed-grid">
                  {[0, 1, 2, 3].map((index) => (
                    <div className={`concept-feed feed-${index}`} key={index}>
                      <span className="feed-label">
                        {text(locale, "VIEW", "مشهد")} {index + 1}
                      </span>
                      <div className="building-geometry" />
                      <div className="detection-box" />
                      <span className="feed-corner" />
                    </div>
                  ))}
                </div>
                <div className="recording-timeline">
                  <span />
                  {Array.from({ length: 16 }, (_, i) => (
                    <i key={i} />
                  ))}
                </div>
              </>
            ) : code ? (
              <>
                <div className="code-concept">
                  <span className="code-pink" />
                  <span />
                  <span />
                  <span className="code-short" />
                  <span />
                  <span className="code-pink code-short" />
                </div>
                <div className="workflow-steps">
                  <span>
                    <Icon name="code" />
                  </span>
                  <i />
                  <span>
                    <Icon name="layers" />
                  </span>
                  <i />
                  <span>
                    <Icon name="check" />
                  </span>
                </div>
                <div className="activity-lines">
                  <i />
                  <i />
                </div>
              </>
            ) : (
              <>
                <div className="invoice-concept">
                  <span className="invoice-concept-title">
                    {text(locale, "Invoice preview", "معاينة الفاتورة")}
                    <span>{text(locale, "DRAFT", "مسودة")}</span>
                  </span>
                  {[0, 1, 2].map((i) => (
                    <div key={i}>
                      <span />
                      <i />
                    </div>
                  ))}
                  <footer>
                    <span />
                    <strong />
                  </footer>
                </div>
                <div className="activity-lines">
                  <i />
                  <i />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <figcaption>
        {text(
          locale,
          "Animated concept • not a released product screen or live feed",
          "تصور متحرك • ليس شاشة منتج فعلي أو بثاً مباشراً",
        )}
        <MotionControl locale={locale} />
      </figcaption>
    </figure>
  );
}
