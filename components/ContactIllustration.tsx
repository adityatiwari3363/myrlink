import { StaticImage } from "./StaticImage";
import { text, type Locale } from "@/lib/i18n";

export function ContactIllustration({ locale = "en" }: { locale?: Locale }) {
  return (
    <figure className="contact-illustration">
      <StaticImage
        src="/images/business-next-step-transparent.png"
        width={1254}
        height={1254}
        sizes="(max-width: 767px) 320px, 420px"
        alt={text(
          locale,
          "A rocket launching from a laptop surrounded by symbols of ideas, planning and business growth",
          "صاروخ ينطلق من حاسوب محمول تحيط به رموز الأفكار والتخطيط ونمو الأعمال",
        )}
      />
    </figure>
  );
}
