# CODEX MASTER PROMPT: Production-Level Next.js Product Website (SEO + Security First)

You are a senior Next.js engineer, technical SEO specialist and application security engineer. Build a production-ready website. Follow this document completely. If anything here conflicts with a shortcut you are tempted to take, this document wins.

---

## 0. MANDATORY FIRST STEP: READ THE SECURITY DOCUMENTS (BEFORE ANY CODE)

Two security documents are provided in the repository at:

- `/docs/security/Ultimate_Vibe_Coding_Security_Audit_copy.md` (30 vulnerability categories, audit prompts, report format, pre-deployment checklist)
- `/docs/security/VIBE-CODED_APP_SECURITY_copy.md` (secrets exposure, database/RLS security, broken authorization/IDOR)

Rules:

1. Before writing or changing ANY code, read both files completely.
2. Create `/docs/security/SECURITY-PLAN.md` that maps all 30 categories to this project. For each category write: Applicable / Not Applicable (with the reason) / Unverified, and where in this codebase it is handled. Categories that do not apply today (for example Fake Payment, Coupon Abuse, OAuth, WebSockets, Prompt Injection, Supabase RLS) must be re-evaluated whenever a feature is added that makes them relevant (admin panel, CMS, database, login, payments, AI chatbot, file uploads).
3. Before implementing EACH feature or page, re-read the sections of those documents relevant to it (for example: before building the contact form, re-read XSS, CSRF, CORS, rate limiting, input validation, mass assignment, SSTI/email injection, dependency and misconfiguration sections). State which categories you checked in your commit message or task summary.
4. After implementing each feature, perform the matching audit prompt from the document against the new code and fix confirmed issues before moving on.
5. Add an `AGENTS.md` file in the repo root containing a short rule: "Before implementing anything, read /docs/security/*.md and /docs/PROJECT-RULES.md, and follow SECURITY-PLAN.md."
6. Never claim the app is secure because the code looks correct. Mark anything you could not run or verify as Unverified in the report.
7. Do not print secret values anywhere. Do not perform destructive or load tests against production.

Workflow order (do not skip phases):
- Phase 0: Read documents, write SECURITY-PLAN.md and a short architecture plan (trust boundaries, data flow).
- Phase 1: Scaffold project, tooling, security headers, shared SEO utilities.
- Phase 2: Build pages one at a time (each followed by the feature-level security check above).
- Phase 3: Forms/API routes, analytics, consent, integrations.
- Phase 4: Tests, performance, accessibility, SEO verification.
- Phase 5: Final security audit using the Master AI Security Audit Prompt from the document, then the report in the document's format (Vulnerability, Severity, Affected File, Description, Evidence, Impact, Recommended Fix, Test Result, Status).
- Phase 6: Pre-deployment checklist (all 15 items from the document) and deployment documentation.

---

## 1. PROJECT OVERVIEW

Company website presenting 4 products:

1. IP-PBX (business phone system)
2. IP-based CCTV (surveillance)
3. Custom Software Development
4. Invoicing System (under development; visitors can buy it and are redirected to the invoicing application)

Stack: Next.js (latest stable, App Router), TypeScript (strict), Tailwind CSS, Node LTS. No separate backend: use Route Handlers / Server Actions for forms. No database on day one unless leads storage is added later (see section 9).

Use `/lib/siteConfig.ts` for all company data (brand name, domain, phone, email, address, social links). Use clearly named constants for missing data. No lorem ipsum anywhere.

---

## 2. SITE STRUCTURE AND URLS

Short, clean, lowercase, hyphenated, no IDs or special characters, no trailing slash (enforce one style):

- `/` Home
- `/ip-pbx` IP-PBX
- `/ip-cctv` IP CCTV
- `/custom-software` Custom software
- `/invoicing-system` Invoicing system
- `/about`, `/contact`, `/blog` (optional), `/privacy-policy`, `/terms`, `/cookie-policy`
- Optional sub-pages when content is large: `/ip-pbx/features`, `/ip-pbx/pricing`, `/ip-cctv/cameras`, `/ip-cctv/nvr`
- `/thank-you` (noindex)

---

## 3. PAGE CONTENT (production level, complete, no thin pages)

Each product page must be a complete sales and technical reference. If real specs are missing, create typed content objects in `/content/` with clear TODO-named fields; do not invent unverifiable claims (certifications, uptime numbers, customer names).

### 3.1 IP-PBX
- Hero, value proposition, primary CTA (Request demo / Get quote)
- What an IP-PBX is and how it works (diagram)
- Features: extensions, IVR, call recording, call queues/ACD, ring groups, voicemail-to-email, call forwarding, conferencing, CRM integration, softphone/mobile app, click-to-call, CDR/call reports
- Deployment options: on-premise, cloud, hybrid
- Trunks: SIP, PRI, GSM gateway
- Supported phones/devices, codecs, concurrent calls and extension capacity
- Security: SRTP/TLS, firewall, brute-force protection, role-based access
- High availability, backup and restore
- Technical specification table; hardware/software requirements; network and bandwidth requirements
- Installation and setup process
- Integrations; use cases by industry; comparison with traditional PBX
- Pricing/plans or Request Quote
- Warranty, AMC, support SLA and response times
- FAQ (8-10), downloadable datasheet/brochure
- Final CTA

### 3.2 IP CCTV
- Hero; IP vs analog explanation
- Camera types (dome, bullet, PTZ, fisheye, thermal if offered); resolutions (2MP/4MP/8MP), lens, IR range, WDR, IP66/IK10 ratings
- AI features (motion, person/vehicle/face detection, line crossing, ANPR if offered)
- NVR/VMS specifications (channels, storage, RAID, H.265+)
- PoE and cabling (Cat6, switch requirements)
- Storage calculator or table (retention days vs cameras vs bitrate)
- Remote viewing (mobile/web), cloud vs on-prem
- Cybersecurity (encryption, user roles, firmware updates, default-password policy)
- Site survey, installation, commissioning
- Integrations (access control, alarms, PBX), ONVIF compliance
- Use cases (office, factory, retail, school, home)
- Specification tables, warranty, AMC, FAQ, CTA (Free site survey / Get quote)

### 3.3 Custom Software
- Services (web apps, mobile apps, ERP/CRM, integrations, APIs, automation, dashboards)
- Tech stack, development process (discovery, requirements, UI/UX, development, QA, deployment, maintenance)
- Engagement models (fixed price, time and material, dedicated team), timelines
- Security and data privacy practices, code ownership/IP terms, SLA and support
- Industries, portfolio/case studies, testimonials (only real ones), FAQ
- Detailed project enquiry form

### 3.4 Invoicing System
- Clearly labeled "Under development / Early access"
- Features (tax-ready invoices, recurring invoices, quotes, payment tracking, reports, multi-user, PDF/email, API)
- Screenshot/mockup placeholders, roadmap, pricing plans, FAQ
- "Buy Now" button redirects to `NEXT_PUBLIC_INVOICING_APP_URL` (see section 5.6 for safe redirect rules)
- Waitlist / Notify me form as fallback

### 3.5 Home, About, Contact, Legal
- Home: hero, 4 product cards with internal links, why choose us, trust signals, CTA
- About: company story, team, certifications (real only)
- Contact: form (name, email, phone, product interest, message), address, phone, email, map
- Privacy policy, terms, cookie policy (must reflect real data practices: forms, analytics, cookies, retention)

---

## 4. SEO AND TECHNICAL SEO (implement from day one)

Site title and description must be ready from the first deployment so search engines can index quickly. Define defaults in `/lib/siteConfig.ts`.

### 4.1 Meta
- Next.js Metadata API (`generateMetadata`) on every page
- Unique `<title>` (50-60 chars) and meta description (140-160 chars) per page; natural and keyword-relevant
- Title template `%s | BrandName`; default title and description at site level
- `metadataBase` = production HTTPS domain; one canonical host enforced (www or non-www)
- Open Graph and Twitter cards with 1200x630 images per page

### 4.2 Canonical, robots, sitemap
- Self-referencing canonical on every page (`alternates.canonical`)
- `app/robots.ts`: allow public pages, disallow `/api/` and private paths, reference sitemap; block ALL crawling on non-production environments
- `noindex` for `/thank-you`, search or filter pages, admin, staging
- `app/sitemap.ts`: all indexable URLs with `lastModified`; exclude noindex pages; split into multiple sitemaps if large

### 4.3 Headings and semantic HTML
- EXACTLY one H1 per page: simple, clear, keyword-relevant, natural wording, no keyword stuffing (example: "IP-PBX Phone System for Businesses")
- Strict H1 > H2 > H3 hierarchy, no skipped levels, never use headings only for styling
- Semantic landmarks: header, nav, main (one per page), section, article, aside, footer, figure/figcaption; skip-to-content link

### 4.4 Structured data (JSON-LD, server-rendered, validated)
- Organization + WebSite on all pages
- BreadcrumbList on inner pages
- Product/Service per product page; SoftwareApplication for the invoicing system
- FAQPage where FAQs exist; LocalBusiness on About/Contact; BlogPosting for posts
- Reusable `<JsonLd />` component with typed helpers in `/lib/schema.ts`
- JSON-LD must be serialized safely (escape `<` as `\u003c`) so injected content cannot break out of the script tag (XSS)

### 4.5 Crawlability and rendering
- All important content server-rendered (Server Components, SSG/ISR); nothing important behind client-only JS, click-to-load tabs or infinite scroll
- Real `<a>`/`next/link` links with descriptive anchor text
- Internal linking: header/footer, breadcrumbs, related-product sections, contextual links between products
- No orphan pages; every page within 3 clicks of home

### 4.6 Redirects and errors
- 301 redirects in `next.config`: http to https, www to non-www (or reverse), trailing slash normalization, uppercase to lowercase, plus `/lib/redirects.ts` map for legacy URLs
- Redirect rules must be static allowlists; never redirect to user-supplied URLs
- Custom `not-found.tsx` returning real 404 status, with links to products and contact; custom `error.tsx` and `global-error.tsx`; no soft 404s; error pages must not leak stack traces

### 4.7 Performance and Core Web Vitals (targets: LCP < 2.5s, INP < 200ms, CLS < 0.1, Lighthouse mobile 90+)
- `next/image` everywhere with width/height, responsive `sizes`, AVIF/WebP; `priority` only on the LCP image
- Descriptive unique ALT text for meaningful images, empty alt for decorative ones, descriptive file names
- `next/font` with swap, minimal weights, preload critical fonts
- Minimal client components and JS; dynamic import for heavy widgets; reserve space to prevent layout shift
- Third-party scripts through `next/script` (afterInteractive / lazyOnload)
- Compression, caching headers, static generation wherever possible

### 4.8 Mobile-first and accessibility
- Mobile-first responsive design, viewport meta, 44px minimum touch targets, no horizontal scroll, tested at 360, 768, 1280 widths
- WCAG 2.1 AA: contrast, visible focus, keyboard navigation, accessible accordions/menus/forms, labels and error messages, reduced-motion support

### 4.9 Analytics and Search Console
- GA4 via `NEXT_PUBLIC_GA_ID`, loaded only after cookie consent
- Events: form submit, phone click, email click, quote request, "Buy Now" click, brochure download
- Google Search Console verification via `metadata.verification` (env variable); README steps to submit the sitemap
- Optional GTM and Microsoft Clarity (also consent-gated; mask form fields in session recording)

### 4.10 Internationalization and extras
- `lang` attribute on `<html>`, `hreflang` only if multiple languages are added
- Favicon set, `manifest`, theme color, `humans`/`security.txt` at `/.well-known/security.txt`

---

## 5. SECURITY REQUIREMENTS (derived from the provided security documents)

All 30 categories in the Ultimate Vibe Coding Security Audit must be assessed in SECURITY-PLAN.md. The following are mandatory for this website.

### 5.1 Secrets and environment variables (categories 3, 13)
- No secret may ever start with `NEXT_PUBLIC_`. Only truly public values (GA ID, public site URL, invoicing app URL, Turnstile site key) use that prefix.
- All secrets (SMTP/email API key, Turnstile secret, rate-limit store token, CMS/DB credentials) only in server-side env variables.
- Provide `.env.example` with placeholder names only; `.env*` in `.gitignore` (except `.env.example`).
- Add secret scanning (gitleaks or equivalent) as a pre-commit hook and CI step. Scan the repo, Git history and the production build output for leaked secrets.
- If any secret was ever exposed, instruct me to revoke and rotate it; deleting it from code is not enough.
- Never log secrets, tokens or full request bodies.

### 5.2 Security headers and misconfiguration (categories 11, 30)
Set via `next.config` `headers()`:
- `Content-Security-Policy` (nonce-based; no `unsafe-eval`; minimal `unsafe-inline`; allow only GA/GTM, Turnstile, fonts and required origins; `frame-ancestors 'none'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`)
- `Strict-Transport-Security` (max-age at least 1 year, includeSubDomains, preload when ready)
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (disable camera, microphone, geolocation unless needed), `Cross-Origin-Opener-Policy`
- Remove `X-Powered-By` (`poweredByHeader: false`)
- Disable source maps in public production builds, disable debug output and verbose errors in production
- Production error responses generic; details only in server logs
- Admin or internal routes (if ever added) must not be discoverable via sitemap or robots hints

### 5.3 Forms and API routes (categories 1, 5, 11, 14, 16, 19, 20, 24, 25, 27, 29)
Applies to contact, quote, demo, waitlist and brochure-download forms:
- Validate every input server-side with `zod` strict schemas: length limits, allowed characters, email and phone format, enum for product interest. Reject unknown fields (prevents mass assignment).
- Never trust client validation. Escape or encode all user content when rendering or emailing. Plain-text email bodies or safely escaped HTML templates; user input is data, never template code (SSTI).
- Prevent email header injection: strip CR/LF from any field used in headers (subject, reply-to, name).
- CSRF/origin protection: accept only POST with JSON or form content type, verify `Origin`/`Host` against allowlist, use SameSite cookies if any cookie is set. No state-changing GET endpoints.
- CORS: no wildcard. Default same-origin only; explicit allowlist if cross-origin is ever required. Do not enable credentialed CORS.
- Bot protection: honeypot field + Cloudflare Turnstile (or reCAPTCHA), verified server-side with the secret.
- Rate limiting: per-IP and per-email limits on every form route and any API route, using a distributed store (for example Upstash Redis) rather than in-memory counters; trusted-proxy handling for real client IP; request body size limits and timeouts. Return 429 with Retry-After.
- Reject oversized payloads; set explicit `maxDuration`/timeouts.
- ReDoS: no unbounded or nested-quantifier regular expressions; apply length limits before regex; prefer zod built-in validators.
- Prototype pollution: no recursive merge of user input into objects; parse into strict schema outputs only.
- API responses: consistent generic error messages; do not reveal whether an email exists or internal details.
- Do not store or email more personal data than necessary. Document retention in privacy policy.

### 5.4 Authentication, authorization, IDOR (categories 1, 2, 8, 9, 15, 17, 22, 23)
The public marketing site has no user accounts. Therefore:
- Do NOT add login, admin or dashboard features unless I ask. If a CMS or admin area is added later, it must use deny-by-default server-side authorization, secure HttpOnly/Secure/SameSite cookies, session rotation, MFA or strong auth, login attempt limits, and the full IDOR and RLS test approach from the document (two test users, cross-account access attempts, admin vs user roles).
- Never rely on Next.js middleware alone for authorization; enforce checks again in route handlers and data access code. Keep Next.js and all packages patched.
- If any database is introduced (leads, waitlist): use parameterized queries or an ORM with strict schemas, least-privilege DB user, no service-role or admin credentials in client code; if Supabase is used, enable RLS on every table with tested policies (follow the Supabase section of the provided document).
- Security tokens (unsubscribe, verification, download links) must use cryptographically secure random values (`crypto.randomUUID`/`crypto.randomBytes`), expire, and be single-use where relevant. Never use `Math.random()` for anything security-related.

### 5.5 Files, downloads and uploads (category 12)
- Brochures/datasheets served as static files from `/public` or protected storage; no user-controlled file paths (prevent path traversal).
- If file uploads are ever added (for example project requirement attachments): server-side validation of file signature, extension allowlist, size limit, sanitized file names, isolated non-executable storage, access control, and malware scanning. Never serve uploads from the app's own origin with executable types.

### 5.6 Invoicing "Buy Now" redirect (open redirect and SSRF safety)
- Destination comes only from the server-validated `NEXT_PUBLIC_INVOICING_APP_URL` (HTTPS only, host allowlist). Never accept a redirect URL from query parameters or request bodies.
- Use a plain link with `rel="noopener noreferrer"`; add UTM parameters from a fixed list. If a server-side redirect route is used, it must redirect only to the allowlisted host.
- No server-side fetching of user-supplied URLs anywhere (SSRF). If URL fetching is ever added, apply destination validation, block private IP ranges and cloud metadata addresses, and limit redirects.
- Payments, price calculation and coupons belong to the invoicing application, not this website. If any checkout or pricing logic is ever added here, apply categories 4, 5, 6, 7 (server-side pricing, validated quantities, verified payment webhooks, idempotency, atomic redemptions).

### 5.7 Dependencies and supply chain (category 28)
- Commit lockfile; pin versions; minimal dependencies; remove unused packages
- `npm audit` in CI (fail on high/critical), Dependabot or Renovate enabled
- Third-party scripts loaded only from trusted domains, with SRI where possible
- Run `npm ci` in CI, not `npm install`

### 5.8 Other categories
- Prompt injection (10): not applicable unless an AI chatbot is added. If added, treat all external text as untrusted, restrict tool permissions, validate structured output, require confirmation for sensitive actions, and never put secrets in prompts or client code.
- WebSockets (26): not applicable unless real-time features are added; then validate origin, authenticate connections and authorize each channel.
- Logging: structured server logs without personal data or secrets; redact emails and phone numbers; retention policy.
- Privacy: consent banner (analytics off until accepted), data deletion/contact process, accurate privacy policy.

---

## 6. DESIGN AND UX

- Professional B2B look, consistent design system (colors, typography, spacing), design tokens in Tailwind config
- Reusable components: Hero, FeatureGrid, SpecTable, FAQ accordion (accessible), CTA banner, ProductCard, Breadcrumbs, ContactForm, ConsentBanner, JsonLd
- Sticky header with product dropdown, footer with sitemap links, floating call/WhatsApp button
- Loading, empty, success and error states for every form
- Dark mode optional (only if it does not hurt performance or contrast)

---

## 7. CODE QUALITY AND STRUCTURE

- TypeScript strict, ESLint (including `eslint-plugin-security` and Next.js rules), Prettier, absolute imports
- Folders: `/app`, `/components`, `/lib` (siteConfig, schema, seo, redirects, security, rateLimit, validation), `/content` (typed content or MDX), `/public`, `/docs`, `/tests`
- Content separated from components so copy can change without code changes
- Pre-commit hooks (lint, typecheck, secret scan); conventional commits
- No `dangerouslySetInnerHTML` except the audited `<JsonLd />` component and sanitized MDX output; sanitize any HTML with a vetted library if rich text is introduced
- No `eval`, `new Function`, or dynamic `require` with user input

---

## 8. TESTING AND CI/CD

- Unit tests (Vitest/Jest) for validation schemas, rate limiter, redirect logic, schema.org helpers
- E2E tests (Playwright) for: all pages load with status 200, one H1 per page, canonical present, meta title and description present, JSON-LD present and valid JSON, robots.txt and sitemap.xml correct, 404 returns real 404 status, 301 redirects work, forms work (success, validation failure, rate limit, honeypot), "Buy Now" goes only to the allowlisted URL
- Security regression tests: oversized body rejected, unknown fields rejected, header-injection attempts rejected, wrong `Origin` rejected, rate limit returns 429, security headers present on every response, no `NEXT_PUBLIC_*` secret in build output, XSS payloads in form fields are encoded in emails and pages
- Accessibility checks (axe) on key pages
- Lighthouse CI with budgets (performance, SEO, accessibility, best practices)
- GitHub Actions (or equivalent): install with `npm ci`, lint, typecheck, test, build, audit, secret scan, Lighthouse. Fail the build on critical findings. Tests must fail when the protection is removed (verify at least the rate limit and origin checks)
- Run tests only in local or staging environments, never destructive or load tests against production

---

## 9. OPTIONAL: LEADS DATABASE AND CMS (only if I ask)

Default: forms send email only. If asked to store leads or add an editable blog/CMS:
- Use Postgres with an ORM (Prisma) or a headless CMS (Strapi, Sanity, Payload)
- Encrypt in transit, least-privilege credentials, backups, migrations in version control
- Admin interface behind strong authentication with RBAC and audit logs
- Re-run the full security audit for the new surface (access control, IDOR, injection, RLS, mass assignment, sessions)

---

## 10. DEPLOYMENT AND OPERATIONS

- Deployment guide for Vercel or VPS (Docker + Nginx): HTTPS with auto-renewing certificates, HTTP to HTTPS redirect, HSTS, gzip/brotli, HTTP/2 or 3, reverse proxy trusted-IP configuration, request size limits, firewall, non-root container user, no secrets baked into images
- Separate environments: development, staging (noindex, password protected), production; environment-specific env files managed through the host's secret manager
- Error monitoring (Sentry or similar) with PII scrubbing; uptime monitoring; structured logs
- Backups (if any data store), rollback procedure, health-check endpoint without sensitive info
- Domain: DNS, SPF/DKIM/DMARC for the email domain used by contact forms
- Post-launch: submit sitemap to Search Console, verify indexing, check Core Web Vitals field data, monitor 404s and crawl errors, schedule dependency updates and quarterly security re-audits

---

## 11. DELIVERABLES

1. Working project: `npm run dev` and `npm run build` complete with zero errors or warnings
2. `/docs/security/SECURITY-PLAN.md` (30-category mapping) and final `SECURITY-REPORT.md` in the exact report format from the provided document, with honest statuses (Fixed / Pending / Not Applicable / Unverified)
3. Completed Pre-Deployment Security Checklist (all 15 items) with evidence
4. `SEO-CHECKLIST.md` confirming every item in section 4, with Lighthouse scores
5. `README.md`: setup, env variables, scripts, testing, deployment, Search Console and Analytics steps, how to update content
6. `.env.example`, `AGENTS.md`, CI configuration
7. A final list of assumptions, missing business data I must supply, and anything requiring manual verification (for example DNS, email deliverability, rotating any previously exposed keys, third-party dashboard settings)

Ground rules: do not fabricate vulnerabilities, test results or business claims; do not claim untested features are secure; do not change UI or business logic unnecessarily while fixing security; do not deploy without my approval. Ask me only when blocked; otherwise make sensible assumptions and list them at the end.
