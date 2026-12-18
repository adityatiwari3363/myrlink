import { StaticImage } from "./StaticImage";
import { text, type Locale } from "@/lib/i18n";

export function AboutIllustration({ locale = "en" }: { locale?: Locale }) {
  return (
    <figure className="about-illustration">
      <StaticImage
        src="/images/business-understanding-handshake-transparent.png"
        width={1606}
        height={979}
        sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1400px) 42vw, 540px"
        alt={text(
          locale,
          "Two business professionals shaking hands beside project plans and charts",
          "متخصصان في الأعمال يتصافحان بجانب خطط المشروع والمخططات",
        )}
      />
    </figure>
  );
}
