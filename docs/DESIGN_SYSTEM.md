# MYRLINK enterprise design system

The approved design is implemented in `app/enterprise.css`. Use its shared tokens as the source for current colors and spacing. The light palette uses #f8f9fc, #172647 and #243f96 for the page, main text and primary action. The dark equivalents are #101827, #eff4ff and #b7caff. Headings use self-hosted Oxygen Light at 300, English body uses Inter and Arabic uses IBM Plex Sans Arabic Regular at 400. Each new family has its original SIL OFL notice under `public/fonts`. English and Arabic font choices are MYRLINK's own configuration. Only Oxygen was observed in the reference's computed heading declarations.

The desktop header includes a solutions disclosure and native search dialog. At widths of 1360px and below, the drawer replaces the full menu. Phone account links sit in the utility row. Account pages use simplified chrome. The product diagrams animate on hover and respect reduced motion and the existing pause preference. The earlier proposal below is retained as design history.

Status: proposed on 17 December 2026; not applied to the application. Review preview: [design-proposal.html](design-proposal.html). The owner explicitly requires approval at Stage 5 of the Phase 1 completion prompt. The updated brand is MYRLINK and the platform covers all four solution domains.

## Actual reference observations

Visited [Avaya's public homepage](https://www.avaya.com/en/) in Chromium at 1440, 768 and 390px. Screenshots and computed styles are under design-reference/. The browser returned 200 at all three widths. No reference assets were imported into the application.

| Sample | Computed style observed |
|---|---|
| Body | Noto Sans JP declaration; 16px / 26px, weight 300 |
| Desktop hero | Oxygen, sans-serif declaration; 50px / 65px, weight 300, tracking 2px |
| Mobile hero | 36px / 46.8px, weight 300, tracking 2px |
| Section heading | Desktop 38px / 49.4px; smaller layouts 28px / 36.4px |
| Navigation | ellipsis-avaya-font, Noto Sans JP declaration; 16px, weight 350, tracking .25px |
| Sample action | 16px / 22.4px; 10px 16px padding; square corners |
| Visible surfaces | White, black text; sampled cyan action background rgb(97,214,255) |

These are CSS declarations, not proof of the actual rendered font file or a font license. A third-party auxiliary panel opened during desktop/tablet inspection and reduced body width by 400px; the cookie dialog and lazy-loaded content affected screenshots. Consequently those body widths are not adopted as container measurements. Main observed characteristics: calm typography, clear white space, structured product navigation, strong content hierarchy and restrained surfaces. No Avaya claims, logos, images, source code or font files are copied. Dark mode was not established as a reference behavior; it is MYRLINK's own requirement.

## Proposed tokens (original MYRLINK direction)

| Token | Light | Dark |
|---|---|---|
| brand / action | #111466 | #b9baff |
| brand accent | #5533ff | #a994ff |
| page | #f7f8fd | #101329 |
| surface | #ffffff | #1a1e37 |
| text | #171c4c | #f2f3ff |
| secondary text | #5e668a | #bcc3df |
| border | #dfe3f0 | #3b4264 |
| restrained accent | #ad316d | #f4a4cb |
| success | #176b50 | #83dec1 |
| warning | #805500 | #f4cf83 |
| error | #b42338 | #ffb0bc |
| information | #2258a6 | #9dc7ff |

Contrast values require implementation-time testing against the actual paired surfaces; token selection alone is not a WCAG claim. Focus: 3px solid brand accent, 3px offset, never color alone. Disabled and read-only states remain visibly labeled.

Use the existing self-hosted Inter (OFL license already present) for English headings, body and controls: weights 400/500/600. Avoid new English font downloads. Proposed Arabic: self-hosted IBM Plex Sans Arabic under its OFL license after source/license verification; retain system Arabic fallback until then. Do not import Avaya's declared custom navigation font. The preview's Arabic currently uses a system fallback and is not a final Arabic font specimen.

Type: hero clamp(36px,4.2vw,60px), weight 500, line-height 1.12; h2 28–40px/1.2; card title 20–24px/1.3; body 16px/1.65; nav/control 14–16px/1.45; labels 14px/1.5; help text minimum 13px/1.5. Arabic letter spacing stays normal; English heading tracking -.02em. One h1 per page, semantic heading order.

Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96px. Container 1280px maximum, inline gutters 20px phone/32px tablet/48px desktop. Inputs/actions minimum 48px high and 44px touch area. Radius 8px controls, 12px cards, 16px feature panels; avoid pill-shaped controls everywhere. Shadow 0 12px 40px rgb(17 20 102 / .06), reserved for floating content. Borders define normal cards. Transitions 160ms controls/220ms panels; honor reduced motion.

Breakpoints: phone below 768px; tablet 768–1199px; full desktop navigation at 1200px if content fits. Fall back earlier if Arabic or zoom creates collisions. CSS uses logical inline/block properties, mirrored layouts and semantic dir attributes. No forced desktop widths on mobile.

## Shared component contract

Reuse existing CSS/Tailwind and React; add no UI framework. Central tokens must drive both Next.js and generated Keycloak theme variables. Build components when consumed: Button (primary/secondary/outline/text, pending, disabled), labeled Field/Password/Select/Checkbox/Radio/Search, Card/KPI, Badge, Alert, EmptyState, loading skeleton, accessible Dialog and navigation. Tables, Tabs, Tooltip, Toast, Breadcrumb and Pagination get their shared specifications now and implementations only when a real Phase 1 use requires them. Do not add decorative nonfunctional controls to satisfy a component checklist.

Errors have text and associated fields; success/status announcements use live regions. Dialogs support accessible names, focus placement/restoration, trap, Escape and backdrop dismissal. Menus use disclosure buttons and ordinary links, with keyboard access and explicit expanded states. Every visible action must have a real destination or implementation. Private data and authorization never depend on component visibility.

Approve this design direction before replacing the existing site/theme. The preview demonstrates original layout, hierarchy, tokens, light/dark and RTL; only selected headings switch to Arabic in this review specimen. Full Arabic translation and final font rendering are implementation acceptance requirements. Its sample search/forms are explicitly labeled visual specimens and do not claim an implemented backend.
