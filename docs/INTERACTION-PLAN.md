# Interactive UI update plan

User priorities: retain the working header and navigation behavior; keep each product on its own page; make demo video text/font respond to English/Arabic selection; improve useful product interactions according to PROJECT-RULES.md.

First fix: record language-specific product videos and posters from the corresponding server-rendered English/ar-SA interfaces. Arabic recordings must carry RTL and the same Arabic font stack as the page. Native player captions and text descriptions remain localized. No modification to supplied brand PNGs and no new media/network origin.

Then add bounded, local interactive explanations: an IP-PBX call-routing sandbox (no telephone connection), CCTV storage calculator (explicit estimates), custom software project brief builder, and an invoicing roadmap explorer (planned functionality, no release commitment). Feature selection can respond to keyboard and click while retaining all descriptive content in server-rendered HTML.

Trust boundaries: controls update local state only. Brief links contain bounded fixed option identifiers, parsed against explicit allowlists before prefilling the existing contact form. No accounts, database, payments, uploads, credentials, AI services, device permissions or new analytics processor. Existing server validation, bot verification, origin protection and rate limiting stay enforced on actual submissions.

Security categories reviewed: 11 (React rendering/CSP), 16/25 (bounded computation and inputs), 19/20 (no new state-changing API), 21 (fixed media and internal destinations), 24/29 (allowlisted plan options). Numeric demos are not transaction or inventory logic. Keep missing company/product commitments unverified.

Verification: meaningful unit checks for storage arithmetic and bounds/plan parsing; browser checks for simulator states, live estimates, brief transfer, roadmap selection, feature keyboard controls, language-specific media actually playing, mobile layout and accessibility in Arabic/light/dark. Run type/lint/build and the local regression suite. Do not change header behavior or deploy.
