# MYRLINK

Current scope and Phase 1 status: [docs/PRODUCT_SPECIFICATION.md](docs/PRODUCT_SPECIFICATION.md) and [docs/PHASE1_STATUS.md](docs/PHASE1_STATUS.md). MYRLINK is the updated owner-approved platform identity; the application still contains legacy Gulf Support assets pending the explicitly required design approval. It now has a real local authentication/company foundation; the older public-only description below is historical.

The enterprise design is proposed in [docs/design-proposal.html](docs/design-proposal.html), [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) and [docs/UI_UX_SPECIFICATION.md](docs/UI_UX_SPECIFICATION.md). Global search is specified but not yet implemented. Phase 1 is not complete; no Phase 2 or deployment has started.

Local Phase 1 startup/testing and prerequisites: [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md). Current review: http://localhost:3100/login and http://localhost:3100/register, separate from the preserved port 3000 site. Actual test results/limits: [docs/TEST_REPORT.md](docs/TEST_REPORT.md). Never commit or publish .env.local, .local or local test credentials.

## Historical public-site notes

Branding uses the three logo PNGs supplied by the user. Light/dark wordmarks appear in the header and footer, and the standalone mark appears in the favicon, concept illustrations and social previews. See `docs/BRAND-ASSETS.md` for the source mapping. The original images are retained without retouching.

Business technology marketing site: IP-PBX, IP CCTV, custom software and an invoicing product explicitly marked under development. Next.js App Router, TypeScript strict, Tailwind 4. No accounts, database, uploads, payment processing or administration.

## Run locally

Use Node 24 LTS. On Windows PowerShell use `npm.cmd` if the execution policy blocks `npm.ps1`.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview run `npm run build` then `npm start`. Local origin checks intentionally allow only http://localhost:3000, so use that address for forms.

## Configuration

Copy `.env.example` to `.env.local`, then supply values through your host's secret manager in deployment. Public environment variables are build-time values: rebuild when changing them.

- Company identity and production HTTPS origin: `NEXT_PUBLIC_COMPANY_NAME`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_COMPANY_EMAIL`, `NEXT_PUBLIC_COMPANY_PHONE`, `NEXT_PUBLIC_COMPANY_ADDRESS`.
- Footer profiles: set `INSTAGRAM_PROFILE_URL`, `X_PROFILE_URL`, `LINKEDIN_PROFILE_URL`, and `FACEBOOK_PROFILE_URL` to your official HTTPS profile URLs without tracking parameters. Icons become links when configured. WhatsApp uses `NEXT_PUBLIC_COMPANY_PHONE` in international format, including the leading `+`.
- Production indexing requires both a real site URL and `SITE_ENV=production`. Development and preview deployments send noindex and block robots.
- Enquiries: Resend API key, verified sender, recipient; Cloudflare Turnstile site key and secret restricted to the correct host; Upstash REST URL/token; random `RATE_LIMIT_HASH_SECRET` of at least 32 characters. No credentials are included in the repository.
- On Vercel set `TRUSTED_PROXY=vercel`. The server also requires Vercel's platform marker and its overwritten `x-vercel-forwarded-for` header. Other production hosts need a reviewed trusted-IP adapter before enabling enquiries. Generic `X-Forwarded-For` is never trusted. Local development uses a shared bucket.
- Invoicing: `NEXT_PUBLIC_INVOICING_APP_URL` plus a separate exact hostname in `INVOICING_ALLOWED_HOSTS`. Only HTTPS without credentials or non-default ports; no query-provided redirect destinations. Until configured, the page offers an enquiry instead of a purchase link.
- Optional GA4: `NEXT_PUBLIC_GA_ID`. No analytics script loads before opt-in. Cookie settings can revoke consent. Validate the GA property retention and processing region before use.
- Search Console: `GOOGLE_SITE_VERIFICATION` adds verification metadata. After launch verify the canonical domain and submit `/sitemap.xml`.

Enquiry submission fails closed when required services are missing. A successful API response means the email provider accepted the request; delivery to the inbox still needs verification. There is no local pretend-success mode. Never enter production customer information in tests.

## Checks

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
npm audit --audit-level=high
```

Unit tests use mocked providers; browser tests use an unconfigured local production build. Set no real integration secrets while running browser tests. Browser screenshots appear under `test-results`. All visual and integration limits are recorded in `docs/security/SECURITY-REPORT.md` and `SEO-CHECKLIST.md`.

`npm run scan:secrets` checks common credential patterns in source and build files without printing values. Full Git history requires gitleaks and an initialized repository. After initializing Git run `git config core.hooksPath .githooks`; install gitleaks locally before committing. The hook runs lint, types, source scanning and staged secret scanning. CI runs gitleaks with full history. The current workspace initially had no Git repository; no remote or commit is created automatically.

## Content and design

Each product now has a distinct layout and a local planning interaction: IP-PBX call-routing sandbox, CCTV storage planner, custom software brief builder and invoicing roadmap explorer. Calculator assumptions and fixed project choices can populate an editable enquiry; URL plans are validated in `lib/planning.ts` before rendering. These are explanatory tools, not live services, prices or release promises. The header behavior is preserved.

Arabic demo clips and posters are separate assets (`*-ar-demo.webm`, `*-ar-poster.png`) recorded from the Arabic/RTL interface with Arabic typography. Regenerate only Arabic assets with `node scripts/create-demo-videos.mjs --locale=ar`; omit the argument for both languages. See `docs/INTERACTIVE-PRODUCTS.md` and `docs/INTERACTION-PLAN.md`.

The site now includes English and Saudi Arabic. English uses the original URLs; Arabic uses `/ar` and the corresponding product/company/legal paths. Visitors choose a language on first visit and can switch later in the header. Arabic is server-rendered with `lang=ar-SA` and RTL. `content/products.ar.ts` and `content/legal.ar.ts` contain the Arabic copy.

The header also toggles persistent light/dark mode. `myrlink_locale` and `myrlink_theme` are first-party preference cookies (180 days), not authentication sessions. The reference-style UI and dark/RTL styles are in `app/experience.css`. Animated illustrations include pause controls and reduced-motion support.

Each product page includes an original playable concept video with English/Arabic captions, plus scroll-linked illustrations and 3D-style stickers. Videos are local WebM files under `public/media`; they are not live feeds or real product/customer footage. Run `node scripts/create-demo-videos.mjs` against the local production preview to regenerate the clips and posters. See `docs/REFERENCE-AND-MEDIA.md` for provenance. A true live stream needs a separately approved stream URL and access/privacy requirements.

- Company data: `lib/siteConfig.ts`. Unconfirmed company facts: `TODO_COMPANY`.
- Product copy, FAQ and technical considerations: `content/products.ts`. Populate `TODO_verifiedSpecs` and `TODO_supportTerms` only after review.
- Policy drafts: `content/legal.ts`; confirm the operator, jurisdiction, retention, data-processing arrangements and deletion contact before launch.
- Design tokens and responsive styles: `app/globals.css`. Illustrations are original HTML/CSS; no external images, fonts, credentials or invented customer logos.
- Header/footer, CTA, schema and enquiry UI: `components/`.
- Security references and source project brief: `docs/`. Read the plan before adding features. Adding accounts, AI, payments, storage, uploads or a database triggers reassessment of currently inapplicable audit categories.

## Launch handover

See `docs/DEPLOYMENT.md`, `docs/security/PRE-DEPLOYMENT-CHECKLIST.md` and `docs/security/SECURITY-REPORT.md`. Do not publish policy drafts, placeholder addresses, a placeholder security contact or unconfirmed product claims. Deployment is not performed by this task.
