# MYRLINK UI/UX specification

The approved site, dashboard styling and account screens are implemented. The search experience is a modal with categorized suggestions rather than a separate results page. See DESIGN_SYSTEM.md for the implemented tokens and TEST_REPORT.md for browser evidence. The following proposal records the original design intent.

Status: awaiting design approval; source of visual tokens: DESIGN_SYSTEM.md. Existing routes, APIs and security behavior are preserved. Brand: MYRLINK. Review artifacts: design-proposal.html and auth-admin-proposal.html.

## Public navigation and content

Desktop: MYRLINK wordmark/logo at inline start; Home, Solutions, Industries, Resources, About Us, Contact Us; search field/action, language selector, Login and Get Started. Use a compact utility row when the complete label set cannot fit comfortably. Tablet/mobile: logo, search action, language and menu trigger; drawer contains full navigation and account actions. No squeezed links, horizontal page scrolling or hover-only interaction.

Solutions opens four columns, each linking to the existing product page and meaningful section anchors. Include verified public content only. Future SIP/IVR/contact-centre, CCTV monitoring and invoicing capabilities must visibly say planned or subject to integration, rather than imply available subscriptions. Industries/Resources link to real curated content sections initially; avoid empty pages and invented case studies. About Us returns to the header per the new scope and remains in the footer.

Homepage: concise enterprise hero and original owned visual; introduction; four clear solution cards; deeper product summaries with availability labels; industry use cases described as planning scenarios; technology/integration scope without unverified partner logos; security approach; consultation CTA; organized footer. Product pages keep existing slugs, FAQ, planning tools, demo captions and contact destinations. Digital Invoicing remains distinct from MYRLINK subscription billing and clearly under development. The current contact form must continue failing closed when delivery/bot/limit providers are absent.

## Authentication

/login: split desktop layout with MYRLINK identity, short benefits and restrained original communication illustration at one side; concise secure-sign-in entry card at the other. Credentials remain on the branded Keycloak screen, with email, password, native show/hide, recovery and registration. No duplicate application password form. Remember me remains absent while unsupported by the approved session policy. Terms/Privacy, locale, loading/error/expired/recovered states and working links are explicit.

/register: identity/security and company setup are two honest stages matching the implemented architecture. Explain the full journey with progress: identity, password, verified email, authenticator, company, completion. Never suggest company provisioning precedes verified identity. Company form asks name, country, international E.164 phone, timezone and policy acceptance. Suggested defaults SA/+966/Asia-Riyadh remain editable. Optional preferences must not imply paid product access; defer them until a reviewed data-purpose/retention decision exists. Optional industry/size fields are not barriers.

Keycloak registration, password setup, verification email, reset, OTP enrollment/verification, errors and session expiration share the same tokens and identity. Avoid protocol changes for layout. Lost authenticator recovery is an operator-controlled process to be designed separately; password reset cannot replace it. Show completion with verified account/company and a real authorized dashboard redirect.

Auth screens use a simplified brand/locale header and compact legal footer rather than the current full marketing header/footer. Mobile presents the essential card first, with supporting text below or collapsed; no tall decorative panel before the form. Focus and validation work without relying on animation. Pending buttons prevent duplicate submissions while backend idempotency remains authoritative.

## Application shell

Keep current company overview, company setting update, membership switch, audit list and logout. Use a restrained sidebar, title/breadcrumb area and readable cards. Product cards for four domains use unavailable/not connected states with honest descriptions; no live KPI values when unintegrated. Show only authorized available product actions. Roles implemented today are owner, admin and read-only auditor; other role dashboards are later work, not empty fake applications. Future tables use horizontal scrolling within their own wrapper and localized dates/numbers.

## Proposed MYRLINK platform administration

The separate review artifact `auth-admin-proposal.html` adds a static platform-admin overview alongside the existing login and registration previews. Proposed sections: platform users, solution pages, website content and audit log. Summary metrics are intentionally empty; all admin actions are inactive. This is not the existing company workspace dashboard. A platform-admin role does not currently exist and must not be granted through public registration or company membership. Implementation requires a separately provisioned identity, server-side deny-by-default authorization, MFA, audited privileged mutations, tenant-boundary tests and a reviewed API/content-storage scope. The design preview does not implement or claim any of those controls.

## Acceptance matrix after approval

1920/1440/1024/768/390/360px, English/Arabic, light/dark; 200% zoom; keyboard-only menu/search/form/dialog; visible focus; screen-reader labels/errors; axe WCAG 2.2 AA scans supplemented by manual review; no overflow/overlap; correct RTL mirroring; no credential leakage; no broken links; console/network review; regression tests on current planning tools/media/contact. Capture before/after screenshots. Cross-browser and physical-device testing remains explicit, never inferred from Chromium alone.
