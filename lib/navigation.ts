import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";
import { localizedPath, text, type Locale } from "@/lib/i18n";

export function navigationGroups(locale: Locale) {
  const items = locale === "ar" ? arabicProducts : products;
  const labels = [
    text(locale, "Cloud Communication", "الاتصالات السحابية"),
    text(locale, "CCTV & Surveillance", "الكاميرات والمراقبة"),
    text(locale, "Software Development", "تطوير البرمجيات"),
    text(locale, "Digital Invoicing", "الفوترة الرقمية"),
  ];
  // Locale is a closed union; index comes from the fixed local product list.
  /* eslint-disable security/detect-object-injection */
  return [
    ...items.map((p, index) => ({
      id: p.slug,
      href: localizedPath("/" + p.slug, locale),
      label: labels[index],
      links: [
        { href: localizedPath("/" + p.slug, locale), title: p.label },
        {
          href: localizedPath("/" + p.slug + "#features", locale),
          title: text(locale, "Features & capabilities", "المميزات والإمكانات"),
        },
        {
          href: localizedPath("/" + p.slug + "#demo", locale),
          title: text(
            locale,
            "Interactive demo & video",
            "العرض التفاعلي والفيديو",
          ),
        },
        {
          href: localizedPath("/" + p.slug + "#specifications", locale),
          title: text(locale, "Specifications & scope", "المواصفات والنطاق"),
        },
        {
          href: localizedPath("/" + p.slug + "#faq", locale),
          title: text(locale, "Frequently asked questions", "الأسئلة الشائعة"),
        },
      ],
    })),
  ];
}
