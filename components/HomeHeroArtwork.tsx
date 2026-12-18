import { StaticImage } from "./StaticImage";
import { text, type Locale } from "@/lib/i18n";

export function HomeHeroArtwork({ locale = "en" }: { locale?: Locale }) {
  return (
    <figure className="home-hero-art">
      <StaticImage
        src="/images/home-connected-business-transparent.png"
        width={1448}
        height={1086}
        sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1400px) 48vw, 680px"
        loading="eager"
        fetchPriority="high"
        alt={text(
          locale,
          "Connected business technology illustration with an office phone, CCTV camera, software dashboard and invoicing tools",
          "رسم لتقنيات الأعمال المتصلة يضم هاتف مكتب وكاميرا مراقبة ولوحة برمجيات وأدوات الفوترة",
        )}
      />
    </figure>
  );
}
