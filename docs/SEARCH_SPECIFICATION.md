# Global search specification

The Phase 1 implementation uses a bounded index derived from published English and Arabic product descriptions, feature lists, FAQs and company/contact information. The API returns only the fields in `PublicSearchResult`, uses exact query field validation and the existing distributed request limiter, and emits no-store responses. The dialog supports debounced suggestions, category labels, escaped text highlights, keyboard navigation and localized empty/error states. No query is sent to the tenant database. The PostgreSQL search index below remains an earlier design option. The current catalogue does not require that migration.

## Historical design proposal

Authorized Phase 1 scope; substantial search/navigation UI waits for Stage 5 design approval. No search API or search index currently exists. No decorative input will be presented as working search.

## Public content ownership

Index only a build-reviewed allowlist derived from public product/content objects: solution overviews, service descriptions, published feature/FAQ sections, public resources and contact/support information. Use existing English and Arabic routes. Missing documentation is excluded; roadmap content can appear only with a visible planned label. Never crawl arbitrary URLs or index the application/session/identity tables. Separate public search data from tenant data.

Proposed PostgreSQL migration 002: public_search_documents keyed by stable document key+locale, with allowlisted path/anchor, category, title, plain-text excerpt, publication state and search vector/index. A controlled build/seed task owns publication updates. A dedicated read-only search role may SELECT published rows through a constrained view; no grants on tenants, app_users, memberships, audit or auth tables. Publication must be explicit, not derived from user input.

Use PostgreSQL full-text search for English, and normalized Arabic text with the simple configuration plus bounded normalized term matching where stemming does not fit. Normalize Arabic diacritics/tatweel and common alef forms while retaining display text; test actual Arabic relevance. No OpenSearch or separate deployment is justified at this size. Search vectors and migration must be tested before claims of functioning search.

## Public contract and interface

Proposed GET /api/v1/search/public?q=...&locale=en|ar&limit=... . Trim/normalize input; maximum 160 characters, bounded tokens, limit 1–20. Unknown parameters and invalid locales rejected. Parameterized queries only; no SQL or regex built from user text. Distributed request throttles, fixed DB query timeout, generic errors and safe same-origin CORS. Return only title, excerpt, category, locale, allowlisted path and planned/published status. No credential-bearing URLs or private fields.

Proposed /search?q=... and /ar/search?q=... are noindex and absent from sitemap. Render matching terms as React text fragments and mark elements, never raw HTML. Keep display excerpts plain text. Do not persist identifiable search logs by default.

Navbar search field opens a labeled native dialog, with 250ms debounce, cancellation of stale requests, categorized suggestions, matching highlights and a link to full results. Ctrl/Cmd+K opens; arrows navigate; Enter follows the active verified local link; Escape closes and restores trigger focus. Accessible combobox/listbox naming, live result counts, visible focus, loading/empty/error/retry states and mobile full-width layout. Planned service labels must survive in suggestions. Do not steal shortcuts while a user is composing Arabic input.

Authenticated global search is deferred until private product resources exist. A future /api/v1/search must authenticate and authorize every result at query time with membership/permission/RLS; a public index or cached tenant identifier is never a substitute. Test tenant A/B, changed membership, expired sessions and restricted roles before adding private search.

## Required implementation checks

English and Arabic relevance, normalization, empty/no matches, bounded input, unknown fields, query injection, escaped highlight/XSS, missing/failed database behavior, index publication rules, keyboard/focus behavior, mobile/RTL, stale-response handling, rate limiting and proof that private synthetic tenant/identity/audit/session content never appears. This document is a contract, not a report of executed search tests.
