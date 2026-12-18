"use client";
import { useEffect, useRef, useState } from "react";
import { type Locale, text } from "@/lib/i18n";
import { ProductVisual } from "./ProductVisual";
import { Icon } from "./Icon";
export function FeatureExplorer({
  features,
  slug,
  locale = "en",
}: {
  features: [string, string][];
  slug: string;
  locale?: Locale;
}) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  function select(index: number, scroll = false) {
    const next = Math.max(0, Math.min(features.length - 1, index));
    setActive(next);
    if (scroll && window.matchMedia("(min-width: 768px)").matches)
      list.current
        ?.querySelector(`[data-feature-index="${next}"]`)
        ?.scrollIntoView({
          block: "center",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
  }
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting)
            setActive(Number(entry.target.getAttribute("data-feature-index")));
      },
      { rootMargin: "-20% 0px -45% 0px", threshold: 0 },
    );
    for (const card of list.current?.querySelectorAll("[data-feature-index]") ||
      [])
      observer.observe(card);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="feature-explorer">
      <div ref={list} className="feature-story-list">
        {features.map(([title, body], index) => (
          <article
            key={title}
            className={`feature-story-card ${active === index ? "is-active" : ""}`}
            data-feature-index={index}
          >
            <span className="eyebrow">
              {text(locale, "FEATURE", "ميزة")}{" "}
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(features.length).padStart(2, "0")}
            </span>
            <h3>
              <button
                type="button"
                className="feature-select-button"
                aria-pressed={active === index}
                onClick={() => select(index)}
              >
                {title}
                <Icon name="arrow" />
              </button>
            </h3>
            <p>{body}</p>
            <span className="feature-scroll-note">
              {text(locale, "Scroll to explore", "مرر لاستكشاف المزيد")}
              <Icon name="arrow" />
            </span>
          </article>
        ))}
      </div>
      <div className="feature-sticky-visual">
        <ProductVisual slug={slug} locale={locale} active={active} />
        <div className="feature-selected-copy" aria-live="polite">
          <span className="eyebrow">
            {text(locale, "SELECTED FEATURE", "الميزة المحددة")} {active + 1}
          </span>
          <h3>{features.at(active)?.[0]}</h3>
          <p>{features.at(active)?.[1]}</p>
        </div>
        <div className="feature-browser-controls">
          <button
            type="button"
            className="text-button"
            disabled={active === 0}
            onClick={() => select(active - 1, true)}
          >
            {text(locale, "Previous", "السابق")}
          </button>
          <span>
            {active + 1} / {features.length}
          </span>
          <button
            type="button"
            className="text-button"
            disabled={active === features.length - 1}
            onClick={() => select(active + 1, true)}
          >
            {text(locale, "Next feature", "الميزة التالية")}
          </button>
        </div>
      </div>
    </div>
  );
}
