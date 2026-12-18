import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";
import { invoicingIntegration } from "@/content/invoicing-integration";
import { metadata } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";
import { safeInvoicingUrl } from "@/lib/redirects";
import { breadcrumbs } from "@/lib/schema";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { JsonLd } from "./JsonLd";
import { Icon } from "./Icon";
import { Breadcrumbs, CTA, FAQ } from "./Sections";
import { ProductVisual } from "./ProductVisual";
import { FeatureExplorer } from "./FeatureExplorer";
import { DemoMedia, DemoLink } from "./DemoMedia";
import { ProductExperience } from "./ProductExperience";
import { SpecificationDisclosure } from "./SpecificationDisclosure";
import { PbxDashboard } from "./PbxDashboard";

const invoiceSpecificationIcons = [
  "clock",
  "invoice",
  "layers",
  "image",
  "check",
  "layers",
] as const;

export function productMetadata(slug: string, locale: Locale = "en") {
  const p = (locale === "ar" ? arabicProducts : products).find(
    (p) => p.slug === slug,
  );
  if (!p) notFound();
  return metadata(
    text(locale, `${p.label} for a connected workplace`, `${p.label} للأعمال`),
    p.description,
    localizedPath("/" + slug, locale),
  );
}
export function ProductPage({
  slug,
  locale = "en",
}: {
  slug: string;
  locale?: Locale;
}) {
  const items = locale === "ar" ? arabicProducts : products;
  const p = items.find((p) => p.slug === slug);
  if (!p) notFound();
  const invoice = slug === "invoicing-system";
  const integration =
    locale === "ar" ? invoicingIntegration.ar : invoicingIntegration.en;
  const buyUrl = invoice ? safeInvoicingUrl() : null;
  const href = (path: string) => localizedPath(path, locale);
  const t = (en: string, ar: string) => text(locale, en, ar);
  return (
    <div className={`product-page page-${slug}`}>
      <div className="product-hero-band" id="overview">
        <div className="container">
          <Breadcrumbs label={p.label} locale={locale} />
          <section className="product-hero">
            <div className="product-hero-copy">
              <span className="eyebrow">
                {invoice
                  ? t(
                      "UNDER DEVELOPMENT / EARLY INTEREST",
                      "قيد التطوير / تسجيل الاهتمام",
                    )
                  : p.label}
              </span>
              <h1>{p.title}</h1>
              <p>{p.intro}</p>
              <div className="hero-actions">
                <Link
                  href={href("/contact?product=" + slug)}
                  className="button"
                >
                  {invoice
                    ? t("Register your interest", "سجل اهتمامك")
                    : slug === "ip-pbx"
                      ? t("Plan your phone system", "خطط لنظامك الهاتفي")
                      : slug === "ip-cctv"
                        ? t("Plan a site survey", "خطط لمعاينة الموقع")
                        : t("Discuss your project", "ناقش مشروعك")}
                  <Icon name="arrow" />
                </Link>
                <DemoLink slug={slug} locale={locale} />
                {buyUrl && (
                  <a
                    className="button button-accent"
                    href={buyUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("Buy Now", "اشتر الآن")}
                    <Icon name="arrow" />
                  </a>
                )}
              </div>
              <div className="product-signature">
                {(slug === "ip-pbx"
                  ? [
                      t("Calls", "المكالمات"),
                      t("Teams", "الفريق"),
                      t("Connections", "الاتصالات"),
                    ]
                  : slug === "ip-cctv"
                    ? [
                        t("Coverage", "التغطية"),
                        t("Retention", "الاحتفاظ"),
                        t("Control", "التحكم"),
                      ]
                    : slug === "custom-software"
                      ? [
                          t("Discover", "الاكتشاف"),
                          t("Build", "البناء"),
                          t("Integrate", "التكامل"),
                        ]
                      : [
                          t("Planned workflows", "مسارات مخططة"),
                          t("No release date", "دون موعد إطلاق"),
                        ]
                ).map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
              <p className="hero-note">
                {t(
                  "Your requirements. A clear scope. A considered next step.",
                  "متطلباتك أولاً، ثم نطاق واضح وخطوة مدروسة.",
                )}
              </p>
            </div>
            {slug !== "ip-pbx" && slug !== "ip-cctv" && (
              <ProductVisual slug={slug} locale={locale} />
            )}
          </section>
        </div>
      </div>
      <nav
        className="product-section-nav"
        aria-label={t("On this page", "في هذه الصفحة")}
      >
        <div className="container">
          {[
            ["overview", t("Overview", "نظرة عامة")],
            ["features", t("Features", "المميزات")],
            ...(slug === "ip-pbx"
              ? [
                  ["live-dashboard", t("Dashboard preview", "معاينة لوحة التحكم")],
                  ["proposal-reference", t("Full proposal", "العرض الكامل")],
                ]
              : []),
            ...(invoice
              ? [["zatca-integration", t("ZATCA integration", "الربط مع الهيئة")]]
              : []),
            ["demo", t("Video demo", "العرض المرئي")],
            ["specifications", t("Specifications", "المواصفات")],
            ["process", t("How it works", "آلية العمل")],
            ["faq", t("FAQs", "الأسئلة الشائعة")],
          ].map(([id, label]) =>
            id === "demo" ? (
              <DemoLink key={id} slug={slug} locale={locale} className="">
                {label}
              </DemoLink>
            ) : (
              <a href={"#" + id} key={id}>
                {label}
              </a>
            ),
          )}
        </div>
      </nav>
      {invoice && (
        <div className="container">
          <p className="notice">
            {t(
              "This system is under development. Features and illustrations show the planned direction. Pricing, availability and release dates have not been announced.",
              "هذا النظام قيد التطوير. المميزات والرسومات توضح الاتجاه المخطط. لم تعلن الأسعار أو مواعيد التوافر والإطلاق.",
            )}
          </p>
        </div>
      )}
      <ProductExperience slug={slug} locale={locale} />
      <section id="features" className="section feature-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                {t("BUILT AROUND THE WAY YOU WORK", "مصمم حول طريقة عملك")}
              </span>
              <h2>
                {slug === "ip-pbx"
                  ? t(
                      "A more connected way to handle calls.",
                      "طريقة أكثر ترابطاً لإدارة المكالمات.",
                    )
                  : slug === "ip-cctv"
                    ? t(
                        "See the site. Plan the whole system.",
                        "شاهد الموقع وخطط للمنظومة كاملة.",
                      )
                    : slug === "custom-software"
                      ? t(
                          "Software shaped around the work.",
                          "برمجيات تنطلق من طريقة العمل.",
                        )
                      : t(
                          "The modules we are planning.",
                          "الوحدات التي نخطط لها.",
                        )}
              </h2>
            </div>
            <p>
              {t(
                "Explore each capability. Watch the concept come together as you move through the features.",
                "استكشف الإمكانات وتابع تطور التصور أثناء تصفح المميزات.",
              )}
            </p>
          </div>
          {slug === "ip-pbx" ? (
            <FeatureExplorer
              features={p.features}
              slug={slug}
              locale={locale}
            />
          ) : (
            <div className={`distinct-feature-grid features-${slug}`}>
              {p.features.map(([title, body], index) => (
                <article key={title}>
                  <div className="distinct-feature-icon">
                    <Icon name={invoice ? "check" : p.icon} />
                    <span>0{index + 1}</span>
                  </div>
                  {invoice && (
                    <span className="small-badge">{t("PLANNED", "مخطط")}</span>
                  )}
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      {invoice && (
        <section
          className="section container"
          id="zatca-integration"
          aria-labelledby="zatca-integration-heading"
        >
          <div className="section-heading">
            <div>
              <h2 id="zatca-integration-heading">{integration.title}</h2>
              <a
                className="text-link"
                href={integration.guidanceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {integration.guidanceLabel}
                <Icon name="arrow" />
              </a>
            </div>
            <p>{integration.intro}</p>
          </div>
          <div className="distinct-feature-grid">
            {integration.workflows.map(({ icon, title, description }) => (
              <article key={title}>
                <div className="distinct-feature-icon">
                  <Icon name={icon} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <DemoMedia slug={slug} locale={locale} />
      {slug === "ip-pbx" && (
        <section className="section container">
          <span className="eyebrow">
            {t("ONE CONNECTED CALL FLOW", "مسار اتصال مترابط")}
          </span>
          <h2>
            {t(
              "How an IP-PBX connects your team",
              "كيف يربط المقسم الهاتفي فريقك",
            )}
          </h2>
          <p className="section-intro">
            {t(
              "Calls travel between compatible endpoints over your network and reach external numbers through a configured carrier trunk.",
              "تنتقل المكالمات بين الأجهزة المتوافقة عبر شبكتك، وتصل إلى الأرقام الخارجية عبر ربط مع مشغل الاتصالات.",
            )}
          </p>
          <figure>
            <div className="flow-diagram">
              <span>
                {t("Desk phones & softphones", "هواتف مكتبية وبرمجية")}
              </span>
              <Icon name="arrow" />
              <span>IP-PBX</span>
              <Icon name="arrow" />
              <span>{t("Carrier trunk", "ربط مشغل الاتصالات")}</span>
            </div>
            <figcaption className="form-note">
              {t(
                "Conceptual call flow. Actual network design depends on the deployment.",
                "تدفق اتصال توضيحي؛ يعتمد تصميم الشبكة الفعلي على بيئة النشر.",
              )}
            </figcaption>
          </figure>
        </section>
      )}
      <section className="tinted-section" id="specifications">
        <div className="section container spec-layout">
          <div>
            <span className="eyebrow">
              {t("A CLEARER SPECIFICATION", "مواصفات أوضح")}
            </span>
            <h2>
              {t("Scope before assumptions.", "النطاق أولاً، قبل الافتراضات.")}
            </h2>
            <p className="section-intro">
              {t(
                "Final capabilities, licensing and commercial terms are confirmed in a written proposal.",
                "تعتمد الإمكانات والتراخيص والشروط التجارية النهائية في عرض مكتوب.",
              )}
            </p>
            {slug === "ip-pbx" && (
              <a
                className="text-link download-link"
                href="/brochures/ip-pbx-planning-guide.txt"
                download
              >
                {t(
                  "Download the planning guide (English)",
                  "تحميل دليل التخطيط بالإنجليزية",
                )}
                <Icon name="arrow" />
              </a>
            )}
          </div>
          {invoice ? (
            <div className="invoice-specifications">
              {p.specs.map(([label, value], index) => (
                <SpecificationDisclosure
                  key={label}
                  label={label}
                  value={value}
                  icon={invoiceSpecificationIcons.at(index) ?? "layers"}
                />
              ))}
            </div>
          ) : (
            <table className="spec-table">
              <caption className="sr-only">{p.label}</caption>
              <tbody>
                {p.specs.map(([key, value]) => (
                  <tr key={key}>
                    <th scope="row">{key}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
      {slug === "ip-cctv" && (
        <section className="section container">
          <span className="eyebrow">
            {t("STORAGE PLANNING", "تخطيط التخزين")}
          </span>
          <h2>
            {t("Plan your recording retention.", "خطط لمدة حفظ التسجيلات.")}
          </h2>
          <p className="section-intro">
            {t(
              "Estimates at a constant 4 Mbps per camera, recording 24 hours a day. Decimal TB; excludes overhead, redundancy and free space. Actual usage varies by scene and codec.",
              "تقديرات عند معدل ثابت 4 ميجابت/ثانية لكل كاميرا وتسجيل على مدار اليوم. السعات تيرابايت عشرية ولا تشمل النفقات الإضافية أو التكرار أو المساحة الحرة. يختلف الاستخدام الفعلي حسب المشهد والترميز.",
            )}
          </p>
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label={t(
              "Recording storage estimates, scroll to view all columns",
              "تقديرات التخزين، مرر لعرض جميع الأعمدة",
            )}
          >
            <table className="spec-table storage-table">
              <caption className="sr-only">
                {t("Estimated recording storage", "السعة التقديرية للتسجيل")}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{t("Cameras", "الكاميرات")}</th>
                  {[7, 14, 30].map((d) => (
                    <th scope="col" key={d}>
                      {new Intl.NumberFormat(
                        locale === "ar" ? "ar-SA" : "en",
                      ).format(d)}{" "}
                      {t("days", "يوماً")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[4, 8, 16].map((n) => (
                  <tr key={n}>
                    <th scope="row">
                      {new Intl.NumberFormat(
                        locale === "ar" ? "ar-SA" : "en",
                      ).format(n)}
                    </th>
                    {[7, 14, 30].map((days) => (
                      <td key={days}>
                        {new Intl.NumberFormat(
                          locale === "ar" ? "ar-SA" : "en",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          },
                        ).format((n * 4 * 86400 * days) / 8 / 1e6)}{" "}
                        {t("TB", "تيرابايت")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {!invoice && (
        <section
          className="section container product-delivery-process"
          id="process"
        >
          <span className="eyebrow">
            {invoice
              ? t(
                  "ROADMAP / NO COMMITTED DATES",
                  "خارطة التطوير / دون مواعيد ملزمة",
                )
              : t("A CONSIDERED PROCESS", "خطوات مدروسة")}
          </span>
          <h2>
            {invoice
              ? t("From idea to release.", "من الفكرة إلى الإطلاق.")
              : t(
                  "From first conversation to handover.",
                  "من أول محادثة إلى التسليم.",
                )}
          </h2>
          <ol className="steps">
            {p.steps.map(([title, body], index) => (
              <li key={title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {slug === "ip-pbx" && (
        <section className="section container" id="live-dashboard" aria-labelledby="pbx-dashboard-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t("OPERATIONS & CAPACITY", "العمليات والسعة")}</span>
              <h2 id="pbx-dashboard-heading">{t("See the system in operation.", "شاهد النظام أثناء العمل.")}</h2>
            </div>
            <p>{t("Explore the proposal’s example operations dashboard, queue wallboard, call outcomes and an adjustable capacity estimate.", "استكشف لوحة العمليات والطوابير ونتائج المكالمات وتقدير السعة القابل للتعديل.")}</p>
          </div>
          <PbxDashboard locale={locale} />
        </section>
      )}
      {slug === "ip-pbx" && (
        <section className="section container" id="proposal-reference" aria-labelledby="pbx-proposal-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t("FULL TECHNICAL REFERENCE", "المرجع التقني الكامل")}</span>
              <h2 id="pbx-proposal-heading">{t("The complete MYRLINK IPBX proposal.", "عرض MYRLINK IPBX الكامل.")}</h2>
            </div>
            <p>{t("Browse all 19 pages, including feature tables, deployment diagrams, planning charts, reference platforms, support scope and discovery checklists.", "تصفح الصفحات الـ19 بما في ذلك جداول الميزات ومخططات النشر والسعة ومنصات المرجع والدعم.")}</p>
          </div>
          <p className="form-note">{t("The proposal’s dashboard images and operational figures are illustrative samples. The preview above uses sample data and is not connected to live telephony services.", "صور لوحة التحكم وأرقام التشغيل في العرض توضيحية. تستخدم المعاينة أعلاه بيانات عينة وليست متصلة بخدمات هاتف مباشرة.")}</p>
          <div className="proposal-actions">
            <a className="button" href="/proposals/MYRLINK_IPBX_Proposal.pdf" target="_blank" rel="noopener noreferrer">{t("Open or download the full proposal", "افتح أو حمّل العرض الكامل")}</a>
          </div>
          <div className="proposal-frame-wrap">
            <iframe
              className="proposal-frame"
              src="/proposals/MYRLINK_IPBX_Proposal.pdf#view=FitH"
              title={t("Complete 19-page MYRLINK IPBX proposal PDF", "ملف PDF كامل لعرض MYRLINK IPBX من 19 صفحة")}
              loading="lazy"
            />
          </div>
        </section>
      )}
      <FAQ
        items={p.faqs}
        locale={locale}
        title={t(
          `${p.label}: your questions, answered.`,
          `${p.label}: إجابات أسئلتك.`,
        )}
      />
      <section className="container related-products">
        <span className="eyebrow">
          {t("EXPLORE WHAT’S NEXT", "اكتشف الخطوة التالية")}
        </span>
        <h2>{t("Other ways to move forward.", "حلول أخرى للتقدم.")}</h2>
        <div className="hero-actions">
          {items
            .filter((other) => other.slug !== slug)
            .map((other) => (
              <Link
                className="text-link"
                href={href("/" + other.slug)}
                key={other.slug}
              >
                {other.label}
                <Icon name="arrow" />
              </Link>
            ))}
        </div>
      </section>
      <div className="section">
        <CTA
          locale={locale}
          title={
            slug === "ip-pbx"
              ? t("Build your next call flow.", "صمم مسار اتصالك التالي.")
              : slug === "ip-cctv"
                ? t("Bring your site into focus.", "امنح موقعك رؤية أوضح.")
                : slug === "custom-software"
                  ? t(
                      "Let’s scope the right software.",
                      "لنحدد نطاق البرمجيات المناسبة.",
                    )
                  : t(
                      "Help shape your future invoicing workflow.",
                      "ساهم في تشكيل تجربة الفوترة المستقبلية.",
                    )
          }
          href={"/contact?product=" + slug}
          buttonLabel={
            invoice
              ? t("Register your interest", "سجل اهتمامك")
              : t("Discuss your requirements", "ناقش متطلباتك")
          }
        />
      </div>
      <JsonLd
        data={[
          breadcrumbs(p.label, href("/" + slug)),
          {
            "@context": "https://schema.org",
            "@type": invoice ? "SoftwareApplication" : "Service",
            name: p.label,
            description: p.description,
            url: `${siteConfig.url}${href("/" + slug)}`,
            ...(invoice
              ? {
                  applicationCategory: "BusinessApplication",
                  operatingSystem: "Web",
                  creativeWorkStatus: "In development",
                }
              : {
                  provider: { "@type": "Organization", name: siteConfig.name },
                }),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: p.faqs.map(([q, a]) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          },
        ]}
      />
    </div>
  );
}
