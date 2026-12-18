"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { localizedPath, text, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
import styles from "./HomeCarousel.module.css";

const AUTO_ADVANCE_MS = 1500;

export type HeroSlide = {
  path: string;
  label: string;
  title: string;
  description: string;
  cta: string;
  image?: string;
  lightImage?: string;
  darkImage?: string;
  fallback: ReactNode;
};

function SlideImage({
  src,
  first,
  onLoad,
  onError,
}: {
  src: string;
  first: boolean;
  onLoad: () => void;
  onError: () => void;
}) {
  const { props } = getImageProps({
    src,
    alt: "",
    width: 2048,
    height: 1152,
    sizes: "100vw",
    loading: "eager",
    fetchPriority: first ? "high" : "low",
  });
  const { style, ...imageProps } = props;
  void style;
  // Optimized Next.js srcset, with CSS sizing to comply with the site's inline-style CSP.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...imageProps} alt="" onLoad={onLoad} onError={onError} />;
}

export function HomeCarousel({
  locale,
  slides,
  initialTheme,
}: {
  locale: Locale;
  slides: HeroSlide[];
  initialTheme: "light" | "dark";
}) {
  const t = (en: string, ar: string) => text(locale, en, ar);
  const [current, setCurrent] = useState(0);
  const [visited, setVisited] = useState(() => new Set(slides.map((_, i) => i)));
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const [motionAllowed, setMotionAllowed] = useState(true);
  const [announce, setAnnounce] = useState(false);
  const [failedImages, setFailedImages] = useState(() => new Set<number>());
  const [theme, setTheme] = useState(initialTheme);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = slides.at(current)!;
  const running = playing && visible && !hovered;

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() =>
      setTheme(root.dataset.theme === "dark" ? "dark" : "light"),
    );
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setMotionAllowed(!preference.matches);
    const syncVisibility = () => setVisible(!document.hidden);
    syncMotion();
    syncVisibility();
    preference.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      preference.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!running || !motionAllowed) return;
    const interval = setInterval(() => {
      setCurrent((index) => (index + 1) % slides.length);
      setAnnounce(false);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(interval);
  }, [running, motionAllowed, slides.length]);

  const select = (index: number, manual: boolean) => {
    if (manual) setPlaying(false);
    if (index === current) return;
    setCurrent(index);
    setAnnounce(manual);
  };

  const step = (delta: number, manual = true) => {
    select((current + delta + slides.length) % slides.length, manual);
  };

  return (
    <section
      className={styles.hero}
      data-direction={locale === "ar" ? "rtl" : "ltr"}
      aria-label={t("Featured MYRLINK solutions", "حلول MYRLINK المميزة")}
      aria-roledescription={t("carousel", "عرض شرائح")}
      data-paused={!running}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (
          event.target instanceof HTMLElement &&
          event.target.matches(":focus-visible")
        )
          setPlaying(false);
      }}
      onTouchStart={(event) => {
        const point = event.touches.item(0);
        touch.current =
          event.touches.length === 1 && point
            ? { x: point.clientX, y: point.clientY }
            : null;
      }}
      onTouchCancel={() => {
        touch.current = null;
      }}
      onTouchEnd={(event) => {
        const start = touch.current;
        touch.current = null;
        const end = event.changedTouches.item(0);
        if (!start || !end) return;
        const dx = end.clientX - start.x;
        const dy = end.clientY - start.y;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4)
          step((dx < 0 ? 1 : -1) * (locale === "ar" ? -1 : 1));
      }}
    >
      <div className={styles.visuals} aria-hidden="true">
        {slides.map(
          (item, index) =>
            visited.has(index) && (
              <div
                key={item.path}
                className={styles.visual}
                data-active={index === current}
                data-artwork={
                  item.image && !failedImages.has(index) ? "image" : "diagram"
                }
              >
                {(theme === "dark" ? item.darkImage : item.lightImage) &&
                !failedImages.has(index) ? (
                  <SlideImage
                    src={
                      (theme === "dark" ? item.darkImage : item.lightImage) ??
                      item.image!
                    }
                    first={index === 0}
                    onLoad={() => {}}
                    onError={() => setFailedImages((old) => new Set([...old, index]))}
                  />
                ) : (
                  item.fallback
                )}
              </div>
            ),
        )}
      </div>
      <div className={styles.wash} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy} key={slide.path}>
          <p className={styles.kicker}>{slide.label}</p>
          <h1>{slide.title}</h1>
          <p className={styles.description}>{slide.description}</p>
          <Link
            className={`button ${styles.cta}`}
            href={localizedPath(slide.path, locale)}
          >
            {slide.cta}
            <Icon name="arrow" />
          </Link>
        </div>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.round}
            onClick={() => step(-1)}
            aria-label={t("Previous slide", "الشريحة السابقة")}
          >
            <span className={styles.previous}>
              <Icon name="arrow" />
            </span>
          </button>
          <div
            className={styles.indicators}
            role="group"
            aria-label={t("Choose a slide", "اختر شريحة")}
          >
            {slides.map((item, index) => (
              <button
                type="button"
                key={item.path}
                onClick={() => select(index, true)}
                aria-current={index === current ? "true" : undefined}
                aria-label={item.label}
              >
                <span className={styles.track}>
                  {index === current && (
                    <span
                      className={styles.progress}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.round}
            onClick={() => step(1)}
            aria-label={t("Next slide", "الشريحة التالية")}
          >
            <Icon name="arrow" />
          </button>
          <button
            type="button"
            className={styles.round}
            onClick={() => {
              setPlaying(!playing);
            }}
            disabled={!motionAllowed}
            aria-label={
              playing && motionAllowed
                ? t("Pause slideshow", "إيقاف عرض الشرائح مؤقتاً")
                : t("Play slideshow", "تشغيل عرض الشرائح")
            }
          >
            <Icon name={playing && motionAllowed ? "pause" : "play"} />
          </button>
        </div>
      </div>
      <span className="sr-only" role="status">
        {announce ? slide.title : ""}
      </span>
    </section>
  );
}
