import { text, type Locale } from "@/lib/i18n";
import { StaticImage } from "./StaticImage";

export function IPPBXBrandArtwork({ locale }: { locale: Locale }) {
  return (
    <figure className="ippbx-brand-artwork">
      <StaticImage
        src="/images/ippbx-cloud-communication.png"
        width={1536}
        height={1024}
        sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1200px) 48vw, 620px"
        loading="lazy"
        alt={text(
          locale,
          "Illustration of IPPBX and cloud communication with an office phone, laptop, smartphone, and headset",
          "رسم توضيحي للاتصالات السحابية والمقسم الهاتفي يضم هاتف مكتب وحاسوباً محمولاً وهاتفاً ذكياً وسماعة رأس",
        )}
      />
    </figure>
  );
}
