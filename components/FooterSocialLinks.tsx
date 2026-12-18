import { text, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/lib/siteConfig";

const profiles = [
  {
    name: "Instagram",
    href: siteConfig.social.instagram,
    path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z",
  },
  {
    name: "X",
    href: siteConfig.social.x,
    path: "M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.4 5.3 22H2.2l8.3-9.5L2.8 2h6.5l4.6 6.8L18.9 2Zm-1.1 18h1.7L8.1 3.9H6.3L17.8 20Z",
  },
  {
    name: "LinkedIn",
    href: siteConfig.social.linkedin,
    path: "M5 2a2.25 2.25 0 1 1 0 4.5A2.25 2.25 0 0 1 5 2ZM3 8h4v14H3V8Zm7 0h3.8v2a4.5 4.5 0 0 1 4-2.3C21 7.7 22 9.8 22 13v9h-4v-8c0-1.7-.4-2.8-1.9-2.8-1.6 0-2.1 1.1-2.1 2.8v8h-4V8Z",
  },
  {
    name: "WhatsApp",
    href: siteConfig.social.whatsapp,
    path: "M12 2a10 10 0 0 0-8.7 15L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 2a8 8 0 1 1-4.2 14.8l-.4-.2-2.6.7.7-2.6-.3-.4A8 8 0 0 1 12 4Zm-3 3.5c-.7 0-1.5.8-1.5 2 0 2.7 3 5.8 6 6.7 1.3.4 2.6-.3 2.8-1.3.1-.4 0-.6-.3-.7l-2-1c-.3-.1-.5-.1-.7.2l-.7.8a7 7 0 0 1-3-2.7l.6-.8c.2-.2.2-.4.1-.7l-.8-1.9c-.1-.4-.3-.6-.5-.6Z",
  },
  {
    name: "Facebook",
    href: siteConfig.social.facebook,
    path: "M14 22v-9h3l.5-3.5H14V7.3c0-1 .3-1.8 1.8-1.8h1.9V2.3c-.3-.1-1.5-.3-2.8-.3-2.8 0-4.8 1.7-4.8 4.9v2.6H7V13h3.1v9H14Z",
  },
];

export function FooterSocialLinks({ locale }: { locale: Locale }) {
  return (
    <ul
      className="footer-social"
      aria-label={text(locale, "Social media", "وسائل التواصل الاجتماعي")}
    >
      {profiles.map(({ name, href, path }) => {
        const icon = (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            fillRule="evenodd"
            aria-hidden="true"
          >
            <path d={path} />
          </svg>
        );
        const unavailableLabel = text(
          locale,
          `${name} (profile unavailable)`,
          `${name} (الحساب غير متاح)`,
        );
        return (
          <li key={name} data-platform={name.toLowerCase()}>
            {href ? (
              <a
                className="footer-social-icon"
                href={href}
                aria-label={name}
                title={name}
                target="_blank"
                rel="noopener noreferrer"
              >
                {icon}
              </a>
            ) : (
              <span className="footer-social-icon" title={unavailableLabel}>
                {icon}
                <span className="sr-only">{unavailableLabel}</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
