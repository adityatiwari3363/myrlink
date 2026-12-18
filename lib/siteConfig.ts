const TODO_SITE_URL = "https://example.com";
export const TODO_COMPANY = {
  legalName: "",
  team: "",
  certifications: "",
  supportTerms: "",
  retentionDays: null as number | null,
};
function siteUrl() {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || TODO_SITE_URL);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  )
    throw new Error("Site URL must be an HTTPS origin");
  return url.origin;
}

function socialProfile(value: string | undefined, origins: string[]) {
  if (!value) return undefined;
  const url = URL.parse(value);
  if (
    !url ||
    url.protocol !== "https:" ||
    !origins.includes(url.origin) ||
    url.username ||
    url.password ||
    url.pathname === "/" ||
    url.search ||
    url.hash
  )
    return undefined;
  return url.href;
}

const companyPhone = process.env.NEXT_PUBLIC_COMPANY_PHONE || "+966568019982";
const whatsAppNumber = companyPhone.replace(/[\s().-]/g, "");

export const siteConfig = {
  name: "MYRLINK",
  shortName: "MYRLINK",
  url: siteUrl(),
  email: process.env.NEXT_PUBLIC_COMPANY_EMAIL || "admin@gulfitsupport.com",
  phone: companyPhone,
  address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "",
  social: {
    instagram: socialProfile(process.env.INSTAGRAM_PROFILE_URL, [
      "https://www.instagram.com",
      "https://instagram.com",
    ]),
    x: socialProfile(process.env.X_PROFILE_URL, [
      "https://x.com",
      "https://www.x.com",
      "https://twitter.com",
      "https://www.twitter.com",
    ]),
    linkedin: socialProfile(process.env.LINKEDIN_PROFILE_URL, [
      "https://www.linkedin.com",
      "https://linkedin.com",
    ]),
    whatsapp: /^\+[1-9]\d{6,14}$/.test(whatsAppNumber)
      ? `https://wa.me/${whatsAppNumber.slice(1)}`
      : undefined,
    facebook: socialProfile(process.env.FACEBOOK_PROFILE_URL, [
      "https://www.facebook.com",
      "https://facebook.com",
    ]),
  },
  description:
    "Connect your workplace with business phone systems, IP surveillance and custom software. Explore practical technology for the way your business works.",
  production:
    process.env.SITE_ENV === "production" &&
    process.env.NEXT_PUBLIC_SITE_URL !== undefined &&
    process.env.NEXT_PUBLIC_SITE_URL !== TODO_SITE_URL,
};
