import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";
import { localizedPath, type Locale } from "./i18n";
export type PublicSearchResult = {
  id: string;
  title: string;
  excerpt: string;
  href: string;
  category: string;
  planned: boolean;
};
export function normalizeSearch(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}
export function publicDocuments(locale: Locale): PublicSearchResult[] {
  const items = locale === "ar" ? arabicProducts : products,
    ar = locale === "ar";
  const docs: PublicSearchResult[] = [];
  for (const p of items) {
    const href = localizedPath("/" + p.slug, locale),
      planned = p.slug === "invoicing-system";
    docs.push({
      id: p.slug,
      title: p.label,
      excerpt: p.description,
      href,
      category: ar ? "الحلول" : "Solutions",
      planned,
    });
    p.features.forEach(([title, excerpt], i) =>
      docs.push({
        id: p.slug + "-feature-" + i,
        title,
        excerpt,
        href: href + "#features",
        category: ar ? "الإمكانيات" : "Capabilities",
        planned,
      }),
    );
    p.faqs.forEach(([title, excerpt], i) =>
      docs.push({
        id: p.slug + "-faq-" + i,
        title,
        excerpt,
        href: href + "#faq",
        category: ar ? "الأسئلة الشائعة" : "Questions",
        planned,
      }),
    );
  }
  docs.push(
    {
      id: "contact",
      title: ar ? "تواصل مع MYRLINK والدعم" : "Contact MYRLINK and support",
      excerpt: ar
        ? "ناقش احتياجات الاتصالات والكاميرات والبرمجيات والفوترة مع فريقنا."
        : "Discuss communication, CCTV, software or invoicing requirements with our team.",
      href: localizedPath("/contact", locale),
      category: ar ? "الشركة" : "Company",
      planned: false,
    },
    {
      id: "about",
      title: ar ? "عن MYRLINK" : "About MYRLINK",
      excerpt: ar
        ? "تعرف على منهجيتنا في فهم احتياجات العمل وتحديد نطاق الحل."
        : "Our approach to requirements, technology planning and a clearly defined scope.",
      href: localizedPath("/about", locale),
      category: ar ? "الشركة" : "Company",
      planned: false,
    },
  );
  return docs;
}
export function searchPublic(query: string, locale: Locale, limit = 12) {
  const words = normalizeSearch(query.slice(0, 160))
    .split(" ")
    .filter(Boolean)
    .slice(0, 12);
  if (!words.length) return [];
  return publicDocuments(locale)
    .map((doc) => {
      const title = normalizeSearch(doc.title),
        body = normalizeSearch(doc.excerpt);
      const score = words.every((w) => (title + " " + body).includes(w))
        ? words.reduce((n, w) => n + (title.includes(w) ? 5 : 1), 0)
        : 0;
      return { doc, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.doc.id.localeCompare(b.doc.id))
    .slice(0, Math.min(20, Math.max(1, limit)))
    .map((row) => row.doc);
}
