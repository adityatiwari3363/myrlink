import { existsSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { text, type Locale } from "@/lib/i18n";
import { HomeCarousel, type HeroSlide } from "./HomeCarousel";
import { SolutionArtwork } from "./SolutionArtwork";

export async function HomeHero({ locale }: { locale: Locale }) {
  const t = (en: string, ar: string) => text(locale, en, ar);
  const theme =
    (await cookies()).get("myrlink_theme")?.value === "dark" ? "dark" : "light";
  const content = [
    {
      path: "/ip-pbx",
      domain: "phone",
      asset: "ippbx.webp",
      label: t("IPPBX", "المقسم الهاتفي"),
      title: t("Connect Without Boundaries.", "تواصل بلا حدود."),
      description: t(
        "Enterprise IPPBX, cloud telephony and unified communications.",
        "مقاسم هاتفية للمؤسسات، واتصالات سحابية، واتصالات موحّدة.",
      ),
      cta: t("Explore IPPBX", "استكشف المقسم الهاتفي"),
    },
    {
      path: "/ip-cctv",
      domain: "camera",
      asset: "cctv.webp",
      label: t("CCTV", "المراقبة المرئية"),
      title: t("Protect What Matters.", "احمِ ما يهمك."),
      description: t(
        "Advanced CCTV, IP cameras and video surveillance.",
        "أنظمة مراقبة متقدمة، وكاميرات شبكية، ومراقبة بالفيديو.",
      ),
      cta: t("Explore CCTV", "استكشف أنظمة المراقبة"),
    },
    {
      path: "/custom-software",
      domain: "code",
      asset: "software.webp",
      label: t("Custom Software", "البرمجيات المخصصة"),
      title: t("Built Around Your Business.", "صُمّمت لتناسب أعمالك."),
      description: t(
        "Enterprise applications, custom software and system integrations.",
        "تطبيقات للمؤسسات، وبرمجيات مخصصة، وتكامل الأنظمة.",
      ),
      cta: t("Explore Software", "استكشف حلول البرمجيات"),
    },
    {
      path: "/invoicing-system",
      domain: "invoice",
      asset: "invoicing.webp",
      label: t("Digital Invoicing", "الفوترة الرقمية"),
      title: t("Simplify Every Transaction.", "بسّط كل معاملة."),
      description: t(
        "Explore our planned digital invoicing, VAT management and customer billing capabilities.",
        "استكشف إمكانيات الفوترة الرقمية وإدارة ضريبة القيمة المضافة وفوترة العملاء المخطّط لها.",
      ),
      cta: t("Explore Invoicing", "استكشف حلول الفوترة"),
    },
  ] as const;
  const slides: HeroSlide[] = content.map(({ asset, domain, ...slide }) => {
    const darkImage = `/images/home-slides/${asset}`;
    const lightImage = `/images/home-slides/${asset.replace(".webp", "-light.webp")}`;
    const hasDark = existsSync(join(process.cwd(), "public", darkImage));
    const hasLight = existsSync(join(process.cwd(), "public", lightImage));

    return {
      ...slide,
      image: (theme === "dark" ? darkImage : lightImage),
      darkImage: hasDark ? darkImage : undefined,
      lightImage: hasLight ? lightImage : hasDark ? darkImage : undefined,
      fallback: <SolutionArtwork domain={domain} locale={locale} />,
    };
  });
  return <HomeCarousel locale={locale} slides={slides} initialTheme={theme} />;
}
