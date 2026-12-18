# Distinct interactive product pages

Latest mobile Lighthouse on IP-PBX: Performance **94**, Accessibility **100**, Best Practices **100**, SEO **66** (deliberate staging noindex); LCP **1.1 s**, CLS **0**, TBT **280 ms**, no browser console errors. Reports: `docs/lighthouse-interactive.report.html` and `.json`. This is a local lab result with English/light preference cookies; field INP and hosted performance remain Unverified.

Final local checks: **71 browser tests / 25 unit and route tests pass**; lint, strict type check, production build and common-pattern source/build scan pass. Browser coverage includes real interaction states, validated enquiry transfer, localized video playback, the unchanged header flows, 360px English dark layouts and 390px Arabic dark accessibility on all four product pages.

The working header and navigation components were not changed. Product information stays on separate pages.

- IP-PBX: communication-focused page, a labelled local call-routing sandbox, deployment comparison, and keyboard/click feature selection with an illustrated preview. The sandbox never places a call or requests microphone permission.
- IP CCTV: a surveillance-specific hero, coverage-oriented feature layout and adjustable storage planner. Camera count, retention, bitrate and daily hours update a decimal GB/TB estimate. Assumptions and excluded overhead/RAID/spare space are explicit. Selected assumptions can prefill an editable enquiry.
- Custom software: development-oriented hero/services/process, with a three-stage project brief builder. Fixed choices produce a reviewable brief, not a price or delivery commitment. The visitor must review and submit the existing protected form before any message is sent.
- Invoicing: a distinct warm preview, planned module list and clickable development roadmap. All phases remain marked planned; the interface makes no completion, availability, compliance or release-date promise.

Arabic demonstrations now use separate `*-ar-demo.webm` recordings and `*-ar-poster.png` posters. Recordings are generated from the Arabic interface using ar-SA, RTL and Tahoma/Arabic-capable fallback fonts. Each `*-ar-metadata.json` records the source document language, direction, font stack and visible text for verification. Captions and descriptions remain localized. The font/text is baked into the corresponding recording, so switching language now changes the actual video rather than only its captions.

The planning helper rejects malformed/oversized option strings and out-of-range/non-finite numeric assumptions. Incoming URL content is not echoed into the form: only text built from validated fixed options or bounded numeric plans is used. Client calculations are illustrative and create no transaction, inventory update or billing record. Backend contact schemas, origin checks, bot validation and distributed limits remain unchanged.

Security categories assessed: 11,16,19,20,21,24,25,29,30. No new external origins, credentials, account systems, databases, uploads or analytics processors. All interactive choices are ephemeral until the visitor follows a plain internal enquiry link. The source and important product descriptions remain server-rendered; forms remain unavailable unless their existing services are configured.

Local checks cover storage conversions and bounds, allowlisted brief parsing, simulated routing, live estimates, editable brief transfer, roadmap selection, feature keyboard selection, real localized-video playback and Arabic/English mobile accessibility. Final counts/results are added to SECURITY-REPORT.md after the complete regression run. Native-speaker review, actual provider configuration and physical-device checks remain release tasks.
