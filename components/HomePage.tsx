import Link from "next/link";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { SolutionArtwork } from "./SolutionArtwork";
import { Icon } from "./Icon";
import { HomeHero } from "./HomeHero";
import { HomeHeroArtwork } from "./HomeHeroArtwork";
import { IPPBXBrandArtwork } from "./IPPBXBrandArtwork";
export async function HomePage({ locale = "en" }: { locale?: Locale }) {
  const t = (en: string, ar: string) => text(locale, en, ar),
    href = (path: string) => localizedPath(path, locale);
  const solutions = [
    {
      slug: "ip-pbx",
      icon: "phone" as const,
      label: t(
        "IPPBX & Cloud Communication",
        "المقسم الهاتفي والاتصالات السحابية",
      ),
      short: t("Every conversation, connected.", "كل محادثة، على اتصال."),
      body: t(
        "Bring voice, teams and customer conversations into a clearly planned communication environment.",
        "اجمع الاتصالات والفرق ومحادثات العملاء في بيئة اتصالات مصممة باهتمام.",
      ),
      tags: t(
        "Business telephony / Routing / Contact centre",
        "هاتف الأعمال / توجيه المكالمات / مراكز الاتصال",
      ),
      status: t(
        "Platform capabilities subject to integration",
        "إمكانيات المنصة تخضع للتكامل",
      ),
    },
    {
      slug: "ip-cctv",
      icon: "camera" as const,
      label: t("CCTV & Video Surveillance", "الكاميرات والمراقبة المرئية"),
      short: t("A clearer view. A considered plan.", "رؤية أوضح. تخطيط مدروس."),
      body: t(
        "Plan cameras, recording and authorized monitoring around your sites, people and privacy needs.",
        "خطط للكاميرات والتسجيل والمراقبة المصرح بها بما يناسب مواقعك وفرقك ومتطلبات الخصوصية.",
      ),
      tags: t(
        "IP cameras / NVR & VMS / Site planning",
        "كاميرات IP / أنظمة التسجيل / تخطيط المواقع",
      ),
      status: t("Consultation & scoped solutions", "استشارات وحلول حسب النطاق"),
    },
    {
      slug: "custom-software",
      icon: "code" as const,
      label: t("Custom Software Development", "تطوير البرمجيات المخصصة"),
      short: t("Your workflow. Thoughtfully built.", "سير عملك. مصمم بعناية."),
      body: t(
        "Shape enterprise applications, APIs and process automation around the way your business works.",
        "صمم تطبيقات الأعمال وواجهات البرمجة وأتمتة الإجراءات بما يناسب طريقة عملك.",
      ),
      tags: t(
        "Web applications / APIs / System integration",
        "تطبيقات الويب / واجهات البرمجة / تكامل الأنظمة",
      ),
      status: t(
        "Project discovery & development enquiries",
        "طلبات استكشاف المشاريع وتطويرها",
      ),
    },
    {
      slug: "invoicing-system",
      icon: "invoice" as const,
      label: t(
        "Digital Invoicing & E-Invoicing",
        "الفوترة الرقمية والإلكترونية",
      ),
      short: t(
        "Make room for a simpler workday.",
        "امنح يوم عملك مزيداً من البساطة.",
      ),
      body: t(
        "Explore our planned invoicing product for clearer records, organized workflows and less repetitive administration.",
        "استكشف منتج الفوترة المخطط له لتنظيم السجلات والإجراءات وتقليل الأعمال الإدارية المتكررة.",
      ),
      tags: t(
        "Invoice management / Reporting / Arabic & English",
        "إدارة الفواتير / التقارير / العربية والإنجليزية",
      ),
      status: t(
        "Under development · No compliance claim",
        "قيد التطوير · لا يُدّعى الامتثال التنظيمي",
      ),
    },
  ];
  return (
    <div className="enterprise-home">
      {HomeHero({ locale })}
      <section id="solutions" className="enterprise-section container">
        <div className="enterprise-section-heading">
          <div>
            <span className="eyebrow">
              {t("A CONNECTED PORTFOLIO", "مجموعة حلول مترابطة")}
            </span>
            <h2>
              {t("The right technology.", "التقنية المناسبة.")}
              <br />
              {t("For what comes next.", "للخطوة التالية.")}
            </h2>
          </div>
          <p>
            {t(
              "Start with the challenge. Explore four focused areas of expertise, with a clear scope for every solution.",
              "ابدأ بالتحدي. استكشف أربعة مجالات تقنية مع نطاق واضح لكل حل.",
            )}
          </p>
        </div>
        <div className="enterprise-solution-grid">
          {solutions.map((s, i) => (
            <Link
              className="enterprise-solution-card"
              href={href("/" + s.slug)}
              key={s.slug}
            >
              <div className="solution-card-top">
                <span>0{i + 1}</span>
                <Icon name={s.icon} />
              </div>
              <h3>{s.label}</h3>
              <p>{s.body}</p>
              <span className="solution-card-status">
                {i === 3
                  ? t("Under development", "قيد التطوير")
                  : t("Explore the solution", "استكشف الحل")}
                <Icon name="arrow" />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="enterprise-introduction">
        <div className="container enterprise-intro-grid">
          <div className="enterprise-intro-copy">
          <span className="eyebrow">
            {t("MEET MYRLINK", "تعرف على MYRLINK")}
          </span>
          <div>
            <h2>
              {t(
                "Good solutions start with a better understanding.",
                "الحلول الجيدة تبدأ بفهم أعمق.",
              )}
            </h2>
            <p>
              {t(
                "A communication system should fit your team. A surveillance plan should fit your site. Software should fit your workflow. We begin with your requirements, then define a practical path forward.",
                "يجب أن يناسب نظام الاتصالات فريقك، وخطة المراقبة موقعك، والبرمجيات سير عملك. نبدأ باحتياجاتك ثم نحدد مساراً عملياً للمضي قدماً.",
              )}
            </p>
            <Link className="text-link" href={href("/about")}>
              {t("Our approach", "منهجيتنا")}
              <Icon name="arrow" />
            </Link>
          </div>
          </div>
          <HomeHeroArtwork locale={locale} />
        </div>
      </section>
      {solutions.map((s, i) => (
        <section
          className={`enterprise-domain-band domain-band-${s.icon}`}
          key={s.slug}
        >
          <div className="container enterprise-domain-grid">
            <div className="enterprise-domain-copy">
              <span className="eyebrow">
                0{i + 1} / {s.label}
              </span>
              <h2>{s.short}</h2>
              <p>{s.body}</p>
              <span className="domain-tags">{s.tags}</span>
              <div className="enterprise-hero-actions">
                <Link
                  className="button button-outline"
                  href={href("/" + s.slug)}
                >
                  {t("Discover more", "اكتشف المزيد")}
                  <Icon name="arrow" />
                </Link>
              </div>
              <small className="domain-availability">{s.status}</small>
            </div>
            {s.icon === "phone" ? (
              <IPPBXBrandArtwork locale={locale} />
            ) : (
              <SolutionArtwork domain={s.icon} locale={locale} />
            )}
          </div>
        </section>
      ))}
      <section id="industries" className="enterprise-section container">
        <div className="enterprise-section-heading">
          <div>
            <span className="eyebrow">
              {t("YOUR CONTEXT MATTERS", "سياق عملك يصنع الفارق")}
            </span>
            <h2>
              {t("Different industries.", "قطاعات مختلفة.")}
              <br />
              {t("Individual requirements.", "متطلبات خاصة.")}
            </h2>
          </div>
          <p>
            {t(
              "Explore requirements for your environment. These are planning scenarios, not claims of customer deployments.",
              "استكشف احتياجات بيئة عملك. هذه سيناريوهات للتخطيط وليست ادعاءات عن تطبيقات لدى عملاء.",
            )}
          </p>
        </div>
        <div className="industry-grid">
          {[
            [
              t("Offices & enterprises", "المكاتب والمؤسسات"),
              t(
                "Connect teams across locations and workflows.",
                "اربط الفرق بين المواقع وإجراءات العمل.",
              ),
            ],
            [
              t("Retail & hospitality", "التجزئة والضيافة"),
              t(
                "Plan communication and visibility across busy sites.",
                "خطط للاتصالات والرؤية في المواقع الحيوية.",
              ),
            ],
            [
              t("Warehouses & operations", "المستودعات والعمليات"),
              t(
                "Define site coverage and practical process improvements.",
                "حدد تغطية المواقع والتحسينات العملية للإجراءات.",
              ),
            ],
            [
              t("Education & campuses", "التعليم والجامعات"),
              t(
                "Plan communication and operational visibility across schools and campuses.",
                "خطط للاتصالات والرؤية التشغيلية في المدارس والحرم الجامعي.",
              ),
            ],
            [
              t("Healthcare & clinics", "الرعاية الصحية والعيادات"),
              t(
                "Coordinate team communication and visibility needs across facilities.",
                "نسّق تواصل الفرق واحتياجات الرؤية عبر المرافق.",
              ),
            ],
            [
              t("Financial services & branches", "الخدمات المالية والفروع"),
              t(
                "Connect teams and workflows across branches and service locations.",
                "اربط الفرق وإجراءات العمل عبر الفروع ومواقع الخدمة.",
              ),
            ],
          ].map(([title, body], i) => (
            <article key={title}>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
              <Link className="text-link" href={href("/contact")}>
                {t("Discuss your requirements", "ناقش احتياجاتك")}
                <Icon name="arrow" />
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section id="resources" className="enterprise-resources">
        <div className="container">
          <div className="enterprise-section-heading">
            <div>
              <span className="eyebrow">
                {t("MAKE AN INFORMED NEXT STEP", "اتخذ خطوتك التالية بوضوح")}
              </span>
              <h2>{t("Clarity before complexity.", "الوضوح قبل التعقيد.")}</h2>
            </div>
          </div>
          <div className="resource-grid">
            {[
              [
                "/ip-pbx#demo",
                t("See the communication workflow", "شاهد تصور سير الاتصالات"),
                t(
                  "Explore an illustrative call-routing demonstration.",
                  "استكشف عرضاً توضيحياً لتوجيه المكالمات.",
                ),
              ],
              [
                "/ip-cctv#storage-planner",
                t("Plan your recording storage", "خطط لمساحة تسجيلاتك"),
                t(
                  "Estimate storage using the public planning tool.",
                  "قدّر مساحة التخزين باستخدام أداة التخطيط العامة.",
                ),
              ],
              [
                "/custom-software#project-planner",
                t("Start your project brief", "ابدأ وصف مشروعك"),
                t(
                  "Organize the requirements for your next application.",
                  "نظم متطلبات تطبيقك القادم.",
                ),
              ],
            ].map(([path, title, body]) => (
              <Link key={path} href={href(path)}>
                <span>{t("RESOURCE / PLANNING", "موارد / تخطيط")}</span>
                <h3>{title}</h3>
                <p>{body}</p>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="enterprise-trust container">
        <div>
          <span className="eyebrow">
            {t("A CONSIDERED FOUNDATION", "أساس مدروس")}
          </span>
          <h2>
            {t(
              "Confidence starts with clear boundaries.",
              "الثقة تبدأ بحدود واضحة.",
            )}
          </h2>
        </div>
        <div>
          {[
            [
              t("Identity & access", "الهوية والوصول"),
              t(
                "Verified accounts, MFA and permissions for company workspaces.",
                "حسابات موثقة وتحقق متعدد العوامل وصلاحيات لمساحات الشركات.",
              ),
            ],
            [
              t("Privacy & scope", "الخصوصية والنطاق"),
              t(
                "Define data access and integration requirements before enabling a product.",
                "حدد متطلبات الوصول للبيانات والتكامل قبل تفعيل أي منتج.",
              ),
            ],
            [
              t("Honest availability", "وضوح الجاهزية"),
              t(
                "Planned features and disconnected integrations are clearly identified.",
                "تُوضح المميزات المخططة والتكاملات غير المتصلة بوضوح.",
              ),
            ],
          ].map(([title, body]) => (
            <div className="trust-row" key={title}>
              <Icon name="check" />
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="enterprise-final-cta">
        <div className="container">
          <span className="eyebrow">
            {t("YOUR NEXT STEP STARTS HERE", "خطوتك التالية تبدأ هنا")}
          </span>
          <h2>
            {t("What’s next for your business?", "ما الخطوة التالية لأعمالك؟")}
          </h2>
          <p>
            {t(
              "Start a conversation. Define the right solution.",
              "ابدأ بمحادثة. وحدد الحل المناسب.",
            )}
          </p>
          <div className="enterprise-hero-actions">
            <Link className="button" href={href("/contact")}>
              {t("Talk to our team", "تحدث إلى فريقنا")}
              <Icon name="arrow" />
            </Link>
            <Link className="text-link" href={href("/register")}>
              {t("Create your company account", "أنشئ حساب شركتك")}
              <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
