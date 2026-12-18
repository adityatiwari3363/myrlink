"use client";
import { useEffect, useRef, useState } from "react";
import { localizedPath, text } from "@/lib/i18n";
import { normalizeSearch, type PublicSearchResult } from "@/lib/publicSearch";
import { useLocale } from "./LocaleProvider";
function Highlight({ value, query }: { value: string; query: string }) {
  const terms = normalizeSearch(query).split(" ").filter(Boolean);
  return (
    <>
      {value
        .split(/(\s+)/)
        .map((part, i) =>
          terms.some((t) => normalizeSearch(part).includes(t)) ? (
            <mark key={i}>{part}</mark>
          ) : (
            part
          ),
        )}
    </>
  );
}
export function GlobalSearch() {
  const locale = useLocale(),
    t = (en: string, ar: string) => text(locale, en, ar);
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null),
    headerInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false),
    [headerExpanded, setHeaderExpanded] = useState(false),
    [query, setQuery] = useState(""),
    [results, setResults] = useState<PublicSearchResult[]>([]),
    [state, setState] = useState<"idle" | "loading" | "ready" | "error">(
      "idle",
    ),
    [active, setActive] = useState(-1),
    [retry, setRetry] = useState(0);
  const show = () => {
    if (!dialog.current?.open) {
      setHeaderExpanded(false);
      dialog.current?.showModal();
      setOpen(true);
      input.current?.focus();
    }
  };
  useEffect(() => {
    if (headerExpanded) headerInput.current?.focus();
  }, [headerExpanded]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !e.isComposing
      ) {
        e.preventDefault();
        show();
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("search-open");
    return () => document.documentElement.classList.remove("search-open");
  }, [open]);
  useEffect(() => {
    if (!open || query.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState("loading");
      setActive(-1);
      try {
        const r = await fetch(
          `/api/v1/search/public?${new URLSearchParams({ q: query.trim(), locale })}`,
          { signal: controller.signal },
        );
        if (!r.ok) throw Error("Unavailable");
        const body = (await r.json()) as { results: PublicSearchResult[] };
        setResults(body.results);
        setState("ready");
      } catch {
        if (!controller.signal.aborted) setState("error");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale, open, retry]);
  const close = () => dialog.current?.close();
  useEffect(() => {
    if (active >= 0)
      document
        .getElementById(`search-result-${active}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <>
      <div className="global-search-shell" data-expanded={headerExpanded}>
        <button
          type="button"
          className="global-search-trigger"
          onClick={() => {
            if (headerExpanded) show();
            else setHeaderExpanded(true);
          }}
          aria-haspopup="dialog"
          aria-expanded={headerExpanded}
          aria-label={t("Open search", "افتح البحث")}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5" />
          </svg>
        </button>
        <form
          className="global-search-inline"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            show();
          }}
        >
          <input
            ref={headerInput}
            type="search"
            aria-label={t("Search the website", "ابحث في الموقع")}
            placeholder={t("Search", "بحث")}
            maxLength={160}
            tabIndex={headerExpanded ? 0 : -1}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setQuery("");
                setHeaderExpanded(false);
              }
            }}
          />
        </form>
      </div>
      <dialog
        ref={dialog}
        className="global-search-dialog"
        aria-labelledby="search-title"
        onClose={(event) => {
          // A queued close event can arrive after a keyboard shortcut has reopened the dialog.
          if (!event.currentTarget.open) setOpen(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              close();
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            const controls = Array.from(
              e.currentTarget.querySelectorAll<HTMLElement>(
                "button,input,a[href]",
              ),
            ).filter(
              (el) => el.getClientRects().length > 0 && el.tabIndex !== -1,
            );
            if (e.shiftKey && document.activeElement === controls[0]) {
              e.preventDefault();
              controls.at(-1)?.focus();
            } else if (
              !e.shiftKey &&
              document.activeElement === controls.at(-1)
            ) {
              e.preventDefault();
              controls[0]?.focus();
            }
          }
        }}
      >
        <div className="search-heading">
          <div>
            <span className="eyebrow">MYRLINK / {t("EXPLORE", "استكشف")}</span>
            <h2 id="search-title">
              {t("What can we help you find?", "كيف يمكننا مساعدتك؟")}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={t("Close search", "إغلاق البحث")}
          >
            ×
          </button>
        </div>
        <label className="sr-only" htmlFor="global-search-input">
          {t(
            "Search public solutions and resources",
            "البحث في الحلول والموارد العامة",
          )}
        </label>
        <input
          ref={input}
          id="global-search-input"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={query.trim().length >= 2 && results.length > 0}
          aria-controls="public-search-results"
          aria-activedescendant={
            active >= 0 ? `search-result-${active}` : undefined
          }
          placeholder={t(
            "Try call routing, cameras or invoicing…",
            "جرّب توجيه المكالمات أو الكاميرات أو الفوترة…",
          )}
          maxLength={160}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setResults([]);
            setState("idle");
            setActive(-1);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "ArrowDown" && results.length) {
              e.preventDefault();
              setActive((a) => (a + 1) % results.length);
            }
            if (e.key === "ArrowUp" && results.length) {
              e.preventDefault();
              setActive((a) => (a - 1 + results.length) % results.length);
            }
            if (e.key === "Enter" && active >= 0) {
              e.preventDefault();
              document.getElementById(`search-result-${active}`)?.click();
            }
          }}
        />
        <p className="search-status" role="status">
          {query.trim().length < 2
            ? t(
                "Search our solutions, capabilities and frequently asked questions.",
                "ابحث في الحلول والإمكانيات والأسئلة الشائعة.",
              )
            : state === "loading" || state === "idle"
              ? t("Searching…", "جارٍ البحث…")
              : state === "error"
                ? t(
                    "Search is unavailable. Please try again.",
                    "البحث غير متاح حالياً. أعد المحاولة.",
                  )
                : results.length
                  ? `${results.length} ${t("results", "نتائج")}`
                  : t(
                      "No results. Try another keyword.",
                      "لا توجد نتائج. جرّب كلمة أخرى.",
                    )}
        </p>
        {state === "error" && (
          <button
            className="button button-outline"
            onClick={() => setRetry((n) => n + 1)}
          >
            {t("Try again", "أعد المحاولة")}
          </button>
        )}
        <div
          id="public-search-results"
          role="listbox"
          aria-label={t("Search results", "نتائج البحث")}
        >
          {query.trim().length >= 2 &&
            state === "ready" &&
            results.map((r, i) => (
              <a
                id={`search-result-${i}`}
                role="option"
                aria-selected={active === i}
                tabIndex={-1}
                key={r.id}
                href={r.href}
                className="search-result"
                onClick={close}
              >
                <span>
                  {r.category}
                  {r.planned
                    ? ` · ${t("Under development", "قيد التطوير")}`
                    : ""}
                </span>
                <strong>
                  <Highlight value={r.title} query={query} />
                </strong>
                <p>
                  <Highlight value={r.excerpt} query={query} />
                </p>
                <b aria-hidden="true">↗</b>
              </a>
            ))}
        </div>
        {query.trim().length < 2 && (
          <div className="search-shortcuts">
            {[
              ["/ip-pbx", t("Cloud communication", "الاتصالات السحابية")],
              ["/ip-cctv", t("CCTV solutions", "حلول المراقبة")],
              [
                "/custom-software",
                t("Software development", "تطوير البرمجيات"),
              ],
              ["/invoicing-system", t("Digital invoicing", "الفوترة الرقمية")],
            ].map(([path, label]) => (
              <a href={localizedPath(path, locale)} key={path} onClick={close}>
                {label}
                <span>↗</span>
              </a>
            ))}
          </div>
        )}
        <footer className="search-help">
          {t(
            "↑ ↓ Navigate · Enter to open · Esc to close. Public website content only.",
            "↑ ↓ للتنقل · Enter للفتح · Esc للإغلاق. محتوى الموقع العام فقط.",
          )}
        </footer>
      </dialog>
    </>
  );
}
