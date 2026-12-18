"use client";

import { useState } from "react";
import { type Locale, text } from "@/lib/i18n";
import { Icon } from "./Icon";

type Mode = "premise" | "cloud" | "hybrid";

function DeploymentDiagram({ mode, locale }: { mode: Mode; locale: Locale }) {
  const [offline, setOffline] = useState(false);
  const [paused, setPaused] = useState(false);
  const t = (en: string, ar: string) => text(locale, en, ar);
  const local = mode === "premise";
  const cloud = mode === "cloud";
  const status = !offline
    ? t(
        "Connection available: follow the moving dots towards each device.",
        "الاتصال متاح: اتبع النقاط المتحركة باتجاه كل جهاز.",
      )
    : local
      ? t(
          "Office extensions may keep calling locally while the PBX, LAN and power remain available. Internet-based trunks and remote users can lose service; a separate carrier circuit may behave differently.",
          "قد تستمر المكالمات الداخلية عند توفر المقسم والشبكة المحلية والطاقة. قد تتوقف خطوط الإنترنت والمستخدمون عن بُعد؛ وقد يختلف أداء خط المشغل المنفصل.",
        )
      : cloud
        ? t(
            "Office phones lose their route to the hosted PBX. A remote mobile using a separate working connection may still reach it. Backup internet must be designed and tested.",
            "تفقد هواتف المكتب الاتصال بالمقسم السحابي. قد يستمر هاتف بعيد عبر اتصال مستقل يعمل. يجب تصميم اتصال إنترنت احتياطي واختباره.",
          )
        : t(
            "A local PBX may preserve local extension calls. Cloud links, remote users and internet trunks can be interrupted. Hybrid does not mean automatic failover; continuity depends on the chosen design.",
            "قد يحافظ المقسم المحلي على المكالمات الداخلية. قد تنقطع الروابط السحابية والمستخدمون عن بُعد وخطوط الإنترنت. النظام الهجين لا يعني تحويلاً احتياطياً تلقائياً؛ فالاستمرارية تعتمد على التصميم.",
          );
  return (
    <div
      className={`deployment-simulation topology-${mode}${offline ? " connection-offline" : ""}${paused ? " signals-paused" : ""}`}
    >
      <div className="signal-legend">
        <span className="signal-dot" aria-hidden="true" />
        {t(
          "Illustrative call signalling • no real calls",
          "رسم توضيحي لإشارات المكالمات • لا توجد مكالمات فعلية",
        )}
      </div>
      <div
        className="signal-topology"
        dir="ltr"
        role="group"
        aria-label={t("Call signal path", "مسار إشارات المكالمة")}
      >
        <div className="signal-node carrier-node" dir="auto">
          <Icon name="globe" />
          <strong>{t("Caller / carrier", "المتصل / المشغل")}</strong>
          <small>
            {t("Internet SIP trunk shown", "خط SIP عبر الإنترنت في المثال")}
          </small>
        </div>
        <div className="signal-wire external-wire" aria-hidden="true">
          <i />
        </div>
        <div
          className={`signal-node core-node ${local ? "local-node" : "hosted-node"}`}
          dir="auto"
        >
          <Icon name={local ? "layers" : "globe"} />
          <strong>
            {local
              ? t("Local IP-PBX", "المقسم المحلي")
              : t("Cloud IP-PBX", "المقسم السحابي")}
          </strong>
          <small>
            {local
              ? t("Inside your office", "داخل مكتبك")
              : t("Hosted by a provider", "مستضاف لدى مزود الخدمة")}
          </small>
        </div>
        <div
          className={`signal-wire ${local ? "local-wire" : "internet-wire"}`}
          aria-hidden="true"
        >
          <i />
        </div>
        <div className="signal-node office-node" dir="auto">
          <Icon name="layers" />
          <strong>
            {cloud
              ? t("Office router + LAN", "راوتر المكتب + الشبكة")
              : local
                ? t("Office LAN / switch", "شبكة المكتب / المبدّل")
                : t("Local PBX + gateway", "مقسم محلي + بوابة")}
          </strong>
          <small>
            {cloud
              ? t("Internet connects to cloud", "الإنترنت يربط بالسحابة")
              : local
                ? t("Local network connection", "اتصال عبر الشبكة المحلية")
                : t("Configured cloud interconnect", "ربط سحابي مُهيّأ")}
          </small>
        </div>
        <div
          className={`signal-wire ${cloud ? "cloud-device-wire" : "local-wire"}`}
          aria-hidden="true"
        >
          <i />
        </div>
        <div className="signal-devices">
          {[
            t("Reception phone", "هاتف الاستقبال"),
            t("Sales phone", "هاتف المبيعات"),
            t("Office softphone", "تطبيق هاتف المكتب"),
          ].map((label) => (
            <div className="signal-endpoint" key={label} dir="auto">
              <span className="device-indicator" aria-hidden="true" />
              <Icon name="phone" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
      {!local && (
        <div className="remote-branch">
          <Icon name="phone" />
          <div className="remote-signal" dir="ltr" aria-hidden="true">
            <span>{t("Remote mobile", "هاتف بعيد")}</span>
            <span className="signal-wire">
              <i />
            </span>
            <span>{t("Cloud PBX", "مقسم سحابي")}</span>
          </div>
          <p>
            {t(
              "Separate route: remote mobile → its internet connection → cloud PBX. Remote devices do not need to pass through the office LAN.",
              "مسار مستقل: هاتف بعيد ← اتصاله بالإنترنت ← المقسم السحابي. الأجهزة البعيدة لا تحتاج للمرور بشبكة المكتب.",
            )}
          </p>
        </div>
      )}
      <div className="signal-controls">
        <button
          type="button"
          className="button secondary"
          aria-pressed={offline}
          onClick={() => setOffline(!offline)}
        >
          {offline
            ? t("Restore office internet", "استعادة إنترنت المكتب")
            : t(
                "Simulate office internet outage",
                "محاكاة انقطاع إنترنت المكتب",
              )}
        </button>
        <button
          type="button"
          className="button secondary"
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          <Icon name={paused ? "play" : "pause"} />
          {paused
            ? t("Resume signal motion", "استئناف حركة الإشارات")
            : t("Pause signal motion", "إيقاف حركة الإشارات")}
        </button>
      </div>
      <p className="signal-status" role="status">
        {status}
      </p>
      <p className="diagram-caveat">
        {t(
          "Simplified signalling topology. Audio paths, SIP trunks, gateways and security controls vary by platform. Moving dots illustrate connectivity, not measured traffic or guaranteed delivery.",
          "مخطط مبسّط للإشارات. تختلف مسارات الصوت وخطوط SIP والبوابات وضوابط الأمان حسب المنصة. توضح النقاط الاتصال ولا تمثل حركة بيانات مقاسة أو تسليماً مضموناً.",
        )}
      </p>
    </div>
  );
}

export function DeploymentGuide({ locale = "en" }: { locale?: Locale }) {
  const t = (en: string, ar: string) => text(locale, en, ar);
  const modes: {
    id: Mode;
    name: string;
    subtitle: string;
    description: string;
    facts: [string, string][];
  }[] = [
    {
      id: "premise",
      name: t("On-premise", "محلي داخل المنشأة"),
      subtitle: t("Your site. Your PBX.", "موقعك. مقسمك."),
      description: t(
        "The IP-PBX runs on hardware or a virtual machine at your premises. Office phones register to it over your local network; external calls use a configured carrier trunk or gateway.",
        "يعمل المقسم على جهاز أو آلة افتراضية داخل منشأتك. تتصل به هواتف المكتب عبر الشبكة المحلية، وتستخدم المكالمات الخارجية خط مشغل أو بوابة مُهيّأة.",
      ),
      facts: [
        [
          t("Control & maintenance", "التحكم والصيانة"),
          t(
            "Your team or support partner manages the server, updates, backups, access and recovery. Provide reliable power, cooling and protected network access.",
            "يدير فريقك أو شريك الدعم الخادم والتحديثات والنسخ الاحتياطي والوصول والاستعادة. يلزم توفير الطاقة والتبريد وحماية الشبكة.",
          ),
        ],
        [
          t("Internet dependency", "الاعتماد على الإنترنت"),
          t(
            "Local extension calls can remain on the LAN. Internet SIP trunks and remote access depend on their connections; external service is not guaranteed during an outage.",
            "يمكن أن تبقى المكالمات الداخلية على الشبكة المحلية. تعتمد خطوط SIP عبر الإنترنت والوصول عن بُعد على الاتصال؛ ولا تُضمن الخدمة الخارجية أثناء الانقطاع.",
          ),
        ],
        [
          t("When to consider it", "متى يناسبك"),
          t(
            "Sites that want direct infrastructure control and have the skills to operate it. Budget for equipment, licences, maintenance, replacement and carrier service.",
            "للمنشآت التي تريد تحكماً مباشراً ولديها القدرة على التشغيل. تُراعى تكاليف الأجهزة والتراخيص والصيانة والاستبدال وخدمة المشغل.",
          ),
        ],
      ],
    },
    {
      id: "cloud",
      name: t("Cloud", "سحابي"),
      subtitle: t("A hosted PBX. Connected teams.", "مقسم مستضاف. فرق متصلة."),
      description: t(
        "The PBX runs in a provider-hosted environment. Office phones and remote apps connect over the internet, so users can share a phone system across locations without a PBX server in each office.",
        "يعمل المقسم في بيئة يستضيفها مزود الخدمة. تتصل هواتف المكاتب والتطبيقات البعيدة عبر الإنترنت، فتشترك المواقع في نظام هاتفي دون خادم مقسم في كل مكتب.",
      ),
      facts: [
        [
          t("Control & maintenance", "التحكم والصيانة"),
          t(
            "The provider operates hosted infrastructure according to the contract. You still manage users, devices, LAN quality, permissions and account security; confirm backup and export arrangements.",
            "يشغّل المزود البنية المستضافة حسب العقد. وتبقى إدارة المستخدمين والأجهزة وجودة الشبكة والصلاحيات وأمان الحسابات مسؤوليتك؛ تحقق من ترتيبات النسخ والتصدير.",
          ),
        ],
        [
          t("Internet dependency", "الاعتماد على الإنترنت"),
          t(
            "Each device needs a working route to the hosted service. Consider connection quality, power and backup connectivity; a mobile on another network may work during an office outage.",
            "يحتاج كل جهاز إلى اتصال يعمل بالخدمة المستضافة. راعِ جودة الاتصال والطاقة والاتصال الاحتياطي؛ وقد يعمل هاتف على شبكة أخرى أثناء انقطاع المكتب.",
          ),
        ],
        [
          t("When to consider it", "متى يناسبك"),
          t(
            "Distributed teams or offices seeking less local server administration. Compare recurring subscriptions, calling charges, connectivity, data location and exit options.",
            "للفرق الموزعة أو المكاتب التي تريد تقليل إدارة الخوادم المحلية. قارن الاشتراكات ورسوم المكالمات والاتصال وموقع البيانات وخيارات الانتقال.",
          ),
        ],
      ],
    },
    {
      id: "hybrid",
      name: t("Hybrid", "هجين"),
      subtitle: t(
        "Local capability. Cloud reach.",
        "قدرات محلية. امتداد سحابي.",
      ),
      description: t(
        "A hybrid design connects local telephony components with hosted services. This example links an office PBX to a cloud PBX for remote users; other designs may use a local gateway instead. Roles must be defined before installation.",
        "يربط التصميم الهجين مكونات الهاتف المحلية بالخدمات المستضافة. يربط هذا المثال مقسم المكتب بمقسم سحابي للمستخدمين البعيدين؛ وقد تستخدم تصاميم أخرى بوابة محلية. يجب تحديد الأدوار قبل التركيب.",
      ),
      facts: [
        [
          t("Control & maintenance", "التحكم والصيانة"),
          t(
            "Responsibilities are split across your site, provider and support partner. Define routing, numbering, compatibility, monitoring and who restores each component.",
            "تتوزع المسؤوليات بين منشأتك والمزود وشريك الدعم. حدد التوجيه والترقيم والتوافق والمراقبة ومن يستعيد كل مكون.",
          ),
        ],
        [
          t("Internet dependency", "الاعتماد على الإنترنت"),
          t(
            "Local service may continue if a local PBX supports it. Cloud and inter-site routes depend on connectivity. Failover requires compatible equipment, explicit routing and outage tests.",
            "قد تستمر الخدمة المحلية إذا دعمها المقسم المحلي. تعتمد المسارات السحابية وبين المواقع على الاتصال. يحتاج التحويل الاحتياطي إلى أجهزة متوافقة وتوجيه محدد واختبارات انقطاع.",
          ),
        ],
        [
          t("When to consider it", "متى يناسبك"),
          t(
            "Phased migrations, retained local equipment or sites with mixed requirements. Allow for both local and hosted costs, integration work and ongoing operational complexity.",
            "للانتقال التدريجي أو الاحتفاظ بالأجهزة المحلية أو المتطلبات المختلطة. راعِ تكاليف الطرفين وأعمال الربط وتعقيد التشغيل المستمر.",
          ),
        ],
      ],
    },
  ];
  return (
    <section
      className="container deployment-guide"
      aria-labelledby="deployment-heading"
      id="deployment"
    >
      <span className="eyebrow">{t("FOLLOW THE SIGNAL", "تتبّع الإشارة")}</span>
      <h2 id="deployment-heading">
        {t(
          "On-premise, cloud or hybrid: see the difference.",
          "محلي أم سحابي أم هجين؟ شاهد الفرق.",
        )}
      </h2>
      <p className="deployment-intro">
        {t(
          "The main difference is where your PBX runs and how devices reach it. Explore all three architectures, then simulate an office internet outage to understand their dependencies.",
          "الفرق الأساسي هو مكان تشغيل المقسم وكيفية وصول الأجهزة إليه. استكشف البنى الثلاث ثم حاكِ انقطاع إنترنت المكتب لفهم اعتماد كل منها على الاتصال.",
        )}
      </p>
      <nav
        className="deployment-jumps"
        aria-label={t("Deployment options", "خيارات النشر")}
      >
        {modes.map((mode) => (
          <a href={`#deployment-${mode.id}`} key={mode.id}>
            {mode.name}
            <Icon name="arrow" />
          </a>
        ))}
      </nav>
      {modes.map((mode, index) => (
        <article
          className={`deployment-detail deployment-${mode.id}`}
          id={`deployment-${mode.id}`}
          key={mode.id}
        >
          <div className="deployment-title">
            <span className="deployment-badge">0{index + 1}</span>
            <div>
              <span className="eyebrow">{mode.subtitle}</span>
              <h3>{mode.name}</h3>
            </div>
          </div>
          <p className="deployment-description">{mode.description}</p>
          <DeploymentDiagram mode={mode.id} locale={locale} />
          <dl className="deployment-facts">
            {mode.facts.map(([label, body]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
      <aside className="deployment-security">
        <h3>
          {t(
            "Every architecture needs a security and recovery plan.",
            "كل بنية تحتاج إلى خطة أمان واستعادة.",
          )}
        </h3>
        <p>
          {t(
            "Plan access controls, supported encryption such as TLS/SRTP, protected remote access, updates, toll-fraud controls, backups and tested restoration. Confirm recording storage and retention, carrier compatibility, emergency calling arrangements and support responsibilities for the selected platform before commissioning.",
            "خطط للصلاحيات والتشفير المدعوم مثل TLS/SRTP والوصول البعيد المحمي والتحديثات ومنع الاحتيال الهاتفي والنسخ الاحتياطي واختبار الاستعادة. تحقق من تخزين التسجيلات والاحتفاظ بها وتوافق المشغل وترتيبات مكالمات الطوارئ ومسؤوليات الدعم للمنصة المختارة قبل التشغيل.",
          )}
        </p>
      </aside>
    </section>
  );
}
