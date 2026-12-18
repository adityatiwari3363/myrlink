import { siteConfig } from "@/lib/siteConfig";
export const legalPages = {
  "privacy-policy": {
    title: "Privacy policy",
    description:
      "Learn how this website handles enquiry details, optional analytics and browser storage, with clear choices and the data practices awaiting launch review.",
    sections: [
      [
        "About this notice",
        "This notice describes the implemented website. The registered operator, contact details, legal basis, retention period and jurisdiction require confirmation before production launch. It is not a substitute for legal review.",
      ],
      [
        "Information you choose to provide",
        "The enquiry form requests your name, email, optional phone number, product interest and message, plus consent to be contacted. Do not submit sensitive personal or financial information. When configured, the server uses this information to send a plain-text enquiry email; this application does not store leads in a database.",
      ],
      [
        "Processors and abuse prevention",
        "When enabled, Cloudflare Turnstile processes bot-verification signals; Upstash Redis stores keyed hashes used for short-lived rate limits; Resend delivers enquiry emails. The trusted hosting provider may process network and request metadata. Provider contracts, regions and any international transfers need review before enabling submissions.",
      ],
      [
        "Retention and access",
        "Rate-limit counters expire after ten minutes for network limits and one hour for email limits. Enquiry messages remain in the receiving mailbox and email provider according to their configured policies. The operator must set a documented retention period, deletion process and authorized mailbox access before launch. Application error logs contain event codes rather than enquiry bodies.",
      ],
      [
        "Optional analytics",
        "Google Analytics is disabled unless a measurement ID is configured and you explicitly accept analytics. The site stores your consent preference in your browser. Analytics events exclude form contents, phone numbers and email addresses. Provider retention settings must be reviewed before enabling analytics.",
      ],
      [
        "Your choices and requests",
        "You may reject optional analytics and withdraw consent using the cookie settings page. Once the operator contact details are confirmed, use the contact page to request access, correction or deletion of enquiry data. Submitting a form does not subscribe you to marketing.",
      ],
      [
        "External links",
        "An approved invoicing link opens a separate application with its own privacy policy, cookies and terms. Review them before entering information or purchasing.",
      ],
    ],
  },
  terms: {
    title: "Website terms",
    description: `Read the terms for using the ${siteConfig.shortName} website and requesting a proposal. Product availability, scope and commercial terms require written agreement.`,
    sections: [
      [
        "Website information",
        "This website introduces business technology solutions and invites enquiries. Content is general planning guidance. Hardware capabilities, compatibility, availability, service coverage and specifications require confirmation for each proposal.",
      ],
      [
        "Quotes and commercial agreements",
        "An enquiry does not create a contract or guarantee availability. Scope, pricing, taxes, licensing, warranties, AMC, support response times, acceptance criteria, source-code rights and payment terms must be agreed in writing. No uptime or certification claim is made by this website.",
      ],
      [
        "Products under development",
        "The invoicing system is under development. Descriptions and concepts show a planned direction, may change and are not a release commitment. Registering interest is not a purchase or reservation. This website does not collect payments.",
      ],
      [
        "Acceptable use",
        "Use the site lawfully. Do not attempt unauthorized access, interfere with availability, submit malicious content or send other people’s sensitive information.",
      ],
      [
        "Separate applications",
        "External applications have their own terms. Confirm the destination and commercial conditions before purchasing or providing information.",
      ],
      [
        "Operator and jurisdiction",
        "The registered legal operator, governing law, dispute procedure and final commercial terms are awaiting confirmation. These draft terms require operator and legal review before production launch.",
      ],
    ],
  },
  "cookie-policy": {
    title: "Cookie policy",
    description:
      "Review essential browser storage, optional Google Analytics and cookie preferences. Analytics remains disabled until configured and accepted by the visitor.",
    sections: [
      [
        "Essential preferences",
        "The site remembers your language in the myrlink_locale cookie and your light/dark theme in myrlink_theme for up to 180 days. These first-party preference cookies use SameSite=Lax and Secure over HTTPS. localStorage under myrlink:consent remembers your optional analytics choice until cleared or changed. No login or authentication session cookie is created.",
      ],
      [
        "Optional Google Analytics",
        "If configured and accepted, Google Analytics may set _ga and _ga_* cookies and send page and interaction events to Google. We request no Google Signals or advertising personalization. Exact provider cookie lifetimes and retention settings require confirmation in the configured property. Without configuration or consent, analytics scripts are not loaded.",
      ],
      [
        "Bot verification",
        "If the enquiry service is enabled, Cloudflare Turnstile loads on the contact page to verify submissions. Cloudflare may process network and browser signals according to its own terms. No advertising trackers are required for enquiries.",
      ],
      [
        "Change your choice",
        "Use the preference control below to disable analytics and clear accessible Google Analytics cookies for this site. You can also remove site storage through your browser. Third-party processing already completed is not reversed by withdrawal.",
      ],
    ],
  },
} as const;
