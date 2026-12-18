# IP-PBX deployment guide

The IP-PBX page now includes three complete English/Arabic deployment explanations and animated, responsive signalling diagrams. Each diagram has independent pause/resume and office-internet-outage controls. All explanatory content is rendered in the initial HTML; no live calls, network probes, device access or external runtime requests are made. Existing header components are unchanged.

On-premise illustrates an internet SIP trunk reaching a local PBX and office LAN. Cloud illustrates a hosted PBX reached by office devices through their internet connection, plus a separate remote-device path. Hybrid illustrates one possible local/cloud PBX interconnect. Local call continuity is conditional on working local equipment, power and configuration. Hybrid continuity/failover is explicitly conditional, not promised. Dots represent simplified signalling, not actual audio routing or measured traffic.

The guide covers hosting location, maintenance responsibilities, internet dependency, recovery, suitability and cost categories without inventing prices, supported platforms, SLAs or capacities. Reduced-motion preferences and the existing global animation pause are respected.

## Vecteezy asset status

Selected candidate: [Isometric Server Set, Marco Livolsi, resource 2040130](https://www.vecteezy.com/vector-art/2040130-isometric-server-set). The public listing identifies it as a Free Vector requiring attribution. [Vecteezy licensing agreement](https://www.vecteezy.com/licensing-agreement) describes the applicable free-license requirements.

Downloading the public resource page through both an HTTP client and a normal browser was blocked by Vecteezy (HTTP 403 / Cloudflare block). No licensed asset download was obtained, and no preview was substituted or represented as a licensed download. Vecteezy stickers remain pending. The site currently uses original first-party diagram icons. To finish that asset integration, obtain the free download through Vecteezy, retain its licence information, then supply the asset package. Review included SVGs for active content before serving, or use the supplied raster version through StaticImage with local fixed paths; add visible attribution to Marco Livolsi / Vecteezy beside the artwork.

## Security review

Verification: production build, lint, strict types, all 74 browser tests and 25 unit/route tests passed. Credential-pattern scanning checked 648 files with zero findings. New browser checks cover distinct outage/restoration behaviour, keyboard animation controls, computed pause state, reduced motion, Arabic/English 360px dark-mode layout and axe accessibility. Desktop and Arabic mobile screenshots were inspected; console inspection reported zero errors.

Reviewed public-page categories 3, 11, 12, 13, 18, 21, 28, 30: fixed bilingual strings rendered as React text, bounded local boolean state, fixed internal fragment links, no HTML injection, no external asset hotlinks, no new dependencies or APIs, no secrets or network-based simulation. Existing CSP is unchanged. Hosting/provider architecture and actual phone-system failover remain unverified and require platform-specific design/testing.
