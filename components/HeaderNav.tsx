"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "./LocaleProvider";
import { localizedPath, text } from "@/lib/i18n";
import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";

export function HeaderNav() {
  const locale = useLocale();
  const pathname = usePathname();
  const items = locale === "ar" ? arabicProducts : products;
  const href = (path: string) => localizedPath(path, locale);
  const nav = useRef<HTMLElement>(null);
  const [menu, setMenu] = useState<{ slug: string; pinned: boolean } | null>(
    null,
  );
  const close = () => setMenu(null);

  useEffect(() => {
    if (!menu) return;
    const closeOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !nav.current?.contains(event.target)
      ) {
        setMenu(null);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [menu]);

  return (
    <nav
      ref={nav}
      className="enterprise-desktop-nav"
      aria-label={text(locale, "Main navigation", "التنقل الرئيسي")}
    >
      <Link href={href("/")} onClick={close}>
        {text(locale, "Home", "الرئيسية")}
      </Link>
      {items.map((item) => {
        const productHref = href(`/${item.slug}`);
        const panelId = `product-nav-${item.slug}`;
        const expanded = menu?.slug === item.slug;
        return (
          <div
            className="product-nav-item"
            key={item.slug}
            onPointerEnter={({ pointerType }) => {
              if (pointerType === "mouse") {
                setMenu((current) =>
                  current?.slug === item.slug
                    ? current
                    : { slug: item.slug, pinned: false },
                );
              }
            }}
            onPointerLeave={({ pointerType, currentTarget }) => {
              if (
                pointerType !== "mouse" ||
                currentTarget.matches(":focus-within")
              )
                return;
              setMenu((current) =>
                current?.slug === item.slug && !current.pinned ? null : current,
              );
            }}
            onBlur={({ currentTarget, relatedTarget }) => {
              if (!currentTarget.contains(relatedTarget)) {
                setMenu((current) =>
                  current?.slug === item.slug ? null : current,
                );
              }
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !expanded) return;
              event.preventDefault();
              close();
              event.currentTarget.querySelector("button")?.focus();
            }}
          >
            <Link
              href={productHref}
              onClick={close}
              aria-current={pathname === productHref ? "page" : undefined}
            >
              {item.label}
            </Link>
            <button
              type="button"
              className="product-nav-toggle"
              aria-controls={panelId}
              aria-expanded={expanded}
              aria-label={text(
                locale,
                `${item.label} submenu`,
                `القائمة الفرعية لـ ${item.label}`,
              )}
              onClick={({ detail }) => {
                setMenu((current) =>
                  current?.slug === item.slug && (current.pinned || detail === 0)
                    ? null
                    : { slug: item.slug, pinned: true },
                );
              }}
            >
              <span aria-hidden="true" />
            </button>
            <div
              id={panelId}
              className="product-nav-dropdown"
              hidden={!expanded}
            >
              <Link
                className="product-nav-dropdown-title"
                href={productHref}
                onClick={close}
              >
                {item.label} <span aria-hidden="true">↗</span>
              </Link>
              {[
                ["#features", text(locale, "Features", "المميزات")],
                ["#demo", text(locale, "Demo", "العرض التوضيحي")],
                [
                  "#specifications",
                  text(locale, "Specifications", "المواصفات"),
                ],
                ["#faq", text(locale, "FAQs", "الأسئلة الشائعة")],
              ].map(([anchor, label]) => (
                <Link
                  href={`${productHref}${anchor}`}
                  key={anchor}
                  onClick={close}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
      <Link href={href("/#industries")} onClick={close}>
        {text(locale, "Industries", "القطاعات")}
      </Link>
      <Link href={href("/#resources")} onClick={close}>
        {text(locale, "Resources", "الموارد")}
      </Link>
    </nav>
  );
}
