"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { localizedPath, text } from "@/lib/i18n";
import { products } from "@/content/products";
import { arabicProducts } from "@/content/products.ar";
import { useLocale } from "./LocaleProvider";
import { BrandLogo } from "./BrandLogo";

export function MobileNav() {
  const locale = useLocale();
  const items = locale === "ar" ? arabicProducts : products;
  const pathname = usePathname();
  const panel = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => panel.current?.close();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1361px)");
    const onResize = () => {
      if (desktop.matches) panel.current?.close();
    };
    desktop.addEventListener("change", onResize);
    return () => desktop.removeEventListener("change", onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("navigation-open");
    return () => document.documentElement.classList.remove("navigation-open");
  }, [open]);

  return (
    <div className="mobile-nav">
      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={text(locale, "Open navigation menu", "فتح قائمة التنقل")}
        aria-expanded={open}
        aria-controls="mobile-navigation-panel"
        aria-haspopup="dialog"
        onClick={() => {
          panel.current?.showModal();
          setOpen(true);
        }}
      >
        <span className="menu-lines" aria-hidden="true" />
      </button>
      <dialog
        ref={panel}
        id="mobile-navigation-panel"
        className="mobile-sidebar"
        aria-label={text(locale, "Navigation menu", "قائمة التنقل")}
        onClose={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              "button, a[href], summary",
            ),
          ).filter((element) => element.getClientRects().length > 0);
          const first = controls.at(0);
          const last = controls.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            close();
        }}
      >
        <div className="mobile-sidebar-header">
          <BrandLogo />
          <button
            type="button"
            className="mobile-menu-close"
            aria-label={text(
              locale,
              "Close navigation menu",
              "إغلاق قائمة التنقل",
            )}
            onClick={close}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <nav
          aria-label={text(locale, "Mobile navigation", "التنقل عبر الجوال")}
        >
          <Link
            href={localizedPath("/", locale)}
            onClick={close}
            aria-current={
              pathname === localizedPath("/", locale) ? "page" : undefined
            }
          >
            {text(locale, "Home", "الرئيسية")}
          </Link>
          {items.map((item) => (
            <Link
              key={item.slug}
              href={localizedPath(`/${item.slug}`, locale)}
              onClick={close}
              aria-current={
                pathname === localizedPath(`/${item.slug}`, locale)
                  ? "page"
                  : undefined
              }
            >
              {item.label}
            </Link>
          ))}
          <Link href={localizedPath("/#industries", locale)} onClick={close}>
            {text(locale, "Industries", "القطاعات")}
          </Link>
          <Link href={localizedPath("/#resources", locale)} onClick={close}>
            {text(locale, "Resources", "الموارد")}
          </Link>
          <Link href={localizedPath("/about", locale)} onClick={close}>
            {text(locale, "About us", "من نحن")}
          </Link>
          <Link href={localizedPath("/login", locale)} onClick={close}>
            {text(locale, "Login", "تسجيل الدخول")}
          </Link>
          <Link href={localizedPath("/register", locale)} onClick={close}>
            {text(locale, "Register your company", "تسجيل شركتك")}
          </Link>
        </nav>
        <Link
          className="button mobile-sidebar-cta"
          href={localizedPath("/contact", locale)}
          onClick={close}
        >
          {text(locale, "Contact us", "تواصل معنا")}
        </Link>
      </dialog>
    </div>
  );
}
