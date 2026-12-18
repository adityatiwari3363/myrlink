import { ContactExperience } from "@/components/ContactExperience";
import { AboutIllustration } from "@/components/AboutIllustration";
import Link from "next/link";
import { notFound } from "next/navigation";
import { arabicProducts } from "@/content/products.ar";
import { arabicLegal } from "@/content/legal.ar";
import { HomePage } from "@/components/HomePage";
import { ProductPage, productMetadata } from "@/components/ProductPage";
import { Breadcrumbs, CTA } from "@/components/Sections";
import { CookiePreferences } from "@/components/ConsentBanner";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/schema";
import { metadata } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ product?: string; plan?: string }>;
};
const companyPages = new Map([
  [
    "about",
    [
      `عن ${siteConfig.shortName} ومنهجيتنا في حلول تقنية الأعمال`,
      "تعرف على منهجيتنا في فهم متطلبات الأعمال وتصميم حلول الاتصالات والمراقبة والبرمجيات، مع نطاق واضح وخطة تنفيذ مدروسة وتسليم موثق.",
    ],
  ],
  [
    "contact",
    [
      "تواصل معنا لمناقشة مشروعك التقني القادم",
      "ناقش احتياجات المقسم الهاتفي أو كاميرات IP أو البرمجيات المخصصة أو الفوترة. ابدأ بمحادثة واضحة عن متطلبات منشأتك وخيارات التنفيذ المناسبة.",
    ],
  ],
  [
    "thank-you",
    [
      `شكراً لتواصلك مع فريق ${siteConfig.shortName}`,
      "تم قبول استفسارك لدى خدمة توصيل البريد إذا وصلت إلى هذه الصفحة بعد إرسال النموذج. استكشف حلول الاتصالات والمراقبة والبرمجيات المخصصة.",
    ],
  ],
]);
export async function generateMetadata({ params }: Props) {
  const key = (await params).path?.join("/") || "";
  if (!key)
    return metadata(
      `حلول تقنية مترابطة لأعمالك | ${siteConfig.shortName}`,
      "اربط فريقك ومواقعك وعملياتك بأنظمة اتصالات وكاميرات IP وبرمجيات مخصصة. استكشف حلولاً تنطلق من احتياجات منشأتك وخطط لخطوتك التالية.",
      "/ar",
    );
  if (arabicProducts.some((p) => p.slug === key))
    return productMetadata(key, "ar");
  const legal = Object.entries(arabicLegal).find(([slug]) => slug === key)?.[1];
  if (legal) return metadata(legal.title, legal.description, "/ar/" + key);
  const data = companyPages.get(key);
  if (data)
    return metadata(data[0], data[1], "/ar/" + key, key === "thank-you");
  return metadata(
    "الصفحة غير موجودة",
    "تعذر العثور على هذه الصفحة. استكشف حلول الاتصالات والمراقبة والبرمجيات أو تواصل معنا لمناقشة احتياجاتك.",
    "/ar/" + key,
    true,
  );
}
export default async function ArabicPage({ params, searchParams }: Props) {
  const key = (await params).path?.join("/") || "";
  if (!key) return <HomePage locale="ar" />;
  if (arabicProducts.some((p) => p.slug === key))
    return <ProductPage slug={key} locale="ar" />;
  if (key === "contact") {
    const { product, plan } = await searchParams;
    return <ContactExperience locale="ar" product={product} plan={plan} />;
  }  if (key === "about")
    return (
      <>
        <div className="container">
          <Breadcrumbs label="من نحن" locale="ar" />
          <section className="page-hero about-hero">
            <span className="eyebrow">الفكرة وراء التقنية</span>
            <h1>الحلول الجيدة تبدأ بفهم احتياجاتك.</h1>
            <p>
              نطور مساحة تجمع الاتصالات والمراقبة والبرمجيات، مع وضوح حول الدور
              الذي يؤديه كل حل في عملك.
            </p>
            <AboutIllustration locale="ar" />
          </section>
        </div>
        <section className="tinted-section" id="our-approach">
          <div className="section container two-column">
            <div>
              <span className="eyebrow">منهجيتنا</span>
              <h2>ابدأ بفهم العمل، ثم اختر التقنية.</h2>
            </div>
            <div className="prose">
              <p>
                يبدأ نظام الهاتف المناسب بطريقة استقبال فريقك للمكالمات. وتبدأ
                خطة المراقبة بفهم الموقع والخصوصية. وتبدأ البرمجيات بفهم سير
                العمل.
              </p>
              <p>
                نوضح الخيارات ونعتمد نطاقاً عملياً قبل التنفيذ. ستنشر معلومات
                الشركة والفريق والشهادات بعد التحقق، ولا نقدم أرقام عملاء أو
                شراكات أو جوائز غير مؤكدة.
              </p>
              <Link href="/ar/contact" className="text-link">
                أخبرنا عن منشأتك ←
              </Link>
            </div>
          </div>
        </section>
        <div className="section">
          <CTA locale="ar" />
        </div>
        <JsonLd data={breadcrumbs("من نحن", "/ar/about")} />
      </>
    );
  if (key === "thank-you")
    return (
      <section className="container empty-state">
        <span className="eyebrow">خطوتك التالية تبدأ هنا</span>
        <h1>شكراً لتواصلك معنا.</h1>
        <p>إذا وصلت بعد إرسال النموذج، فقد قبلت خدمة توصيل البريد استفسارك.</p>
        <div>
          <Link className="button" href="/ar">
            العودة إلى الرئيسية
          </Link>
        </div>
      </section>
    );
  const legal = Object.entries(arabicLegal).find(([slug]) => slug === key)?.[1];
  if (legal)
    return (
      <div className="container">
        <Breadcrumbs label={legal.title} locale="ar" />
        <section className="page-hero">
          <span className="eyebrow">معلومات واضحة وخيارات مدروسة</span>
          <h1>{legal.title}</h1>
          <p>آخر تحديث: 15 ديسمبر 2026. مسودة لاعتماد المشغل قبل الإطلاق.</p>
        </section>
        <article className="prose section">
          {legal.sections.map(([title, body]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </section>
          ))}
          {key === "cookie-policy" && (
            <section id="preferences">
              <h2>تفضيلاتك</h2>
              <CookiePreferences />
            </section>
          )}
        </article>
        <JsonLd data={breadcrumbs(legal.title, "/ar/" + key)} />
      </div>
    );
  notFound();
}
