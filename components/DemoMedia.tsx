"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
import { ProductVisual } from "./ProductVisual";
import { StaticImage } from "./StaticImage";
const slugs = new Set([
  "ip-pbx",
  "ip-cctv",
  "custom-software",
  "invoicing-system",
]);
const playEvent = "gulf-support:play-demo";
export function DemoLink({
  slug,
  locale = "en",
  className = "button button-outline",
  children,
}: {
  slug: string;
  locale?: Locale;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href="#demo"
      className={className}
      aria-controls={`demo-video-${slug}`}
      onClick={() =>
        window.dispatchEvent(new CustomEvent(playEvent, { detail: slug }))
      }
    >
      {children || (
        <>
          <Icon name="play" />
          {text(locale, "Watch demonstration", "شاهد العرض")}
        </>
      )}
    </a>
  );
}
export function DemoMedia({
  slug,
  locale = "en",
}: {
  slug: string;
  locale?: Locale;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ended, setEnded] = useState(false);
  const [error, setError] = useState("");
  const mediaName = `${slug === "ip-pbx" ? "ip-pbx-workflow" : slug}${locale === "ar" ? "-ar" : ""}`;
  const startPlayback = useCallback(() => {
    const player = video.current;
    if (!player) return;
    player.hidden = false;
    setStarted(true);
    setLoading(true);
    setError("");
    setEnded(false);
    if (player.error) player.load();
    // Call play in the original click gesture, including when the hero dispatches it.
    void player
      .play()
      .then(() => {
        setPlaying(!player.paused);
        setLoading(false);
      })
      .catch((reason: unknown) => {
        setLoading(false);
        if (reason instanceof DOMException && reason.name === "AbortError")
          return;
        setError(
          text(
            locale,
            "Playback did not start. Press Play again, or open the video directly.",
            "لم يبدأ التشغيل. اضغط تشغيل مرة أخرى أو افتح الفيديو مباشرة.",
          ),
        );
      });
  }, [locale]);
  useEffect(() => {
    const play = (event: Event) => {
      if (event instanceof CustomEvent && event.detail === slug)
        startPlayback();
    };
    window.addEventListener(playEvent, play);
    return () => window.removeEventListener(playEvent, play);
  }, [slug, startPlayback]);
  if (!slugs.has(slug)) return null;
  return (
    <section
      id="demo"
      className="section demo-section"
      lang={locale === "ar" ? "ar-SA" : "en"}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {text(locale, "SEE THE IDEA IN MOTION", "شاهد الفكرة تتحرك")}
            </span>
            <h2>
              {text(
                locale,
                slug === "ip-pbx"
                  ? "How an IP-PBX handles your calls."
                  : "A closer look. In motion.",
                "نظرة أقرب، بصورة متحركة.",
              )}
            </h2>
          </div>
          <p>
            {text(
              locale,
              "An original animated concept demo. Illustrations explain the workflow; they do not represent a live connection or a released product.",
              "عرض توضيحي متحرك أصلي يشرح سير العمل، ولا يمثل اتصالاً مباشراً أو منتجاً متاحاً.",
            )}
          </p>
        </div>
        <div
          className={`demo-player${slug === "ip-pbx" ? " workflow-player" : ""}`}
        >
          <video
            ref={video}
            id={`demo-video-${slug}`}
            hidden={!started}
            controls
            muted
            playsInline
            preload="none"
            onPlaying={() => {
              setPlaying(true);
              setLoading(false);
              setEnded(false);
              setError("");
            }}
            onPause={() => {
              setPlaying(false);
              setLoading(false);
            }}
            onEnded={() => {
              setPlaying(false);
              setLoading(false);
              setEnded(true);
            }}
            onWaiting={() => {
              if (started) setLoading(true);
            }}
            onCanPlay={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(
                text(
                  locale,
                  "This video could not load. Try again or open the video directly.",
                  "تعذر تحميل الفيديو. أعد المحاولة أو افتحه مباشرة.",
                ),
              );
            }}
            poster={`/media/${mediaName}-poster.png`}
            aria-label={text(
              locale,
              "Play animated concept demonstration",
              "تشغيل العرض التوضيحي المتحرك",
            )}
          >
            <source src={`/media/${mediaName}-demo.webm`} type="video/webm" />
            <track
              kind="captions"
              src={
                slug === "ip-pbx"
                  ? `/media/${mediaName}.vtt`
                  : `/media/${slug}-${locale}.vtt`
              }
              srcLang={locale === "ar" ? "ar-SA" : "en"}
              label={locale === "ar" ? "العربية" : "English"}
              default={slug !== "ip-pbx"}
            />
            {text(
              locale,
              "Your browser does not support this video.",
              "متصفحك لا يدعم تشغيل هذا الفيديو.",
            )}
          </video>
          {!started && (
            <>
              {slug === "ip-pbx" ? (
                <StaticImage
                  src={`/media/${mediaName}-poster.png`}
                  alt={text(
                    locale,
                    "Call flow from a customer through a SIP provider and IP-PBX to a support extension",
                    "مسار المكالمة من العميل عبر مزود SIP والمقسم إلى تحويلة الدعم",
                  )}
                  width={1280}
                  height={720}
                  sizes="(max-width: 767px) 100vw, 1040px"
                  className="workflow-video-poster"
                />
              ) : (
                <ProductVisual slug={slug} locale={locale} />
              )}
              <button
                type="button"
                className="demo-play-button"
                onClick={startPlayback}
              >
                <span>
                  <Icon name="play" />
                </span>
                {text(locale, "Play concept video", "شغّل الفيديو التوضيحي")}
              </button>
            </>
          )}
          <span className="media-type-label">
            {text(locale, "ANIMATED DEMONSTRATION", "عرض متحرك توضيحي")}
          </span>
        </div>
        {started && (
          <div className="demo-toolbar">
            <div className="demo-controls">
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  if (playing) video.current?.pause();
                  else startPlayback();
                }}
              >
                <Icon name={playing ? "pause" : "play"} />
                {text(
                  locale,
                  playing
                    ? "Pause demonstration"
                    : ended
                      ? "Play again"
                      : "Play demonstration",
                  playing
                    ? "إيقاف العرض مؤقتاً"
                    : ended
                      ? "تشغيل مجدداً"
                      : "تشغيل العرض",
                )}
              </button>
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  if (video.current) video.current.currentTime = 0;
                  startPlayback();
                }}
              >
                {text(locale, "Replay from start", "إعادة التشغيل من البداية")}
              </button>
              <a
                href={`/media/${mediaName}-demo.webm`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                {text(locale, "Open video", "افتح الفيديو")}
                <Icon name="arrow" />
              </a>
            </div>
            <p className="form-note" role="status" aria-live="polite">
              {loading
                ? text(locale, "Loading demonstration…", "جارٍ تحميل العرض…")
                : playing
                  ? text(
                      locale,
                      "Playing · silent animated demonstration",
                      "قيد التشغيل · عرض متحرك دون صوت",
                    )
                  : ended
                    ? text(
                        locale,
                        "Demonstration finished. Replay anytime.",
                        "انتهى العرض. يمكنك إعادته في أي وقت.",
                      )
                    : text(
                        locale,
                        "Demonstration paused.",
                        "العرض متوقف مؤقتاً.",
                      )}
            </p>
            {error && (
              <p role="alert" className="notice">
                {error}
              </p>
            )}
          </div>
        )}
        <details className="video-transcript">
          <summary>
            {text(locale, "Read the video description", "اقرأ وصف الفيديو")}
          </summary>
          <p>
            {text(
              locale,
              slug === "ip-pbx"
                ? "A customer dials the business number. A SIP provider delivers the call to the IP-PBX. An example voice menu offers Sales or Support, then the PBX rings an available Support extension. Two-way voice uses RTP, and call time, duration and outcome can appear in the call log. Routing and media paths vary by configuration. This silent illustration uses no real calls or customer data."
                : slug === "ip-cctv"
                  ? "The illustration shows four stylized camera views, a moving detection outline and a recording timeline. The scenes are computer-drawn; no people, premises or live camera feeds are shown."
                  : "The illustration presents a conceptual business workspace with animated workflow elements. It is not footage of a released application and contains no customer or financial records.",
              slug === "ip-pbx"
                ? "يوضح الرسم مكالمة واردة تمر عبر المقسم إلى تحويلات الفريق. ترمز الأشكال العائمة إلى الاتصال والتكامل والحماية. هذا تصور تخطيطي متحرك دون مكالمات أو بيانات عملاء فعلية."
                : slug === "ip-cctv"
                  ? "يوضح الرسم أربعة مشاهد مبسطة للكاميرات وإطاراً متحركاً للاكتشاف وخطاً زمنياً للتسجيل. جميع المشاهد مرسومة بالحاسوب ولا تعرض أشخاصاً أو مواقع أو كاميرات مباشرة."
                  : "يعرض الرسم مساحة أعمال تصورية وعناصر متحركة لسير العمل. ليس تصويراً لتطبيق متاح ولا يتضمن سجلات عملاء أو بيانات مالية.",
            )}
          </p>
        </details>
      </div>
    </section>
  );
}
