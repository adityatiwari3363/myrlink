# Reference adaptation and media provenance

Update: Arabic demos now have their own WebM files and posters (`*-ar-demo.webm` / `*-ar-poster.png`), generated from the actual Arabic/RTL interface with Tahoma and Arabic-capable fallbacks. Playback selects the localized recording, not just a translated caption track. `*-ar-metadata.json` records the source language, direction, font stack and public illustration text. The supplied company logos and the working header are unchanged by this localization fix.

Reference pages supplied by the user:

- https://appmyr.com/
- https://appmyr.com/ipbx-solution/
- https://appmyr.com/cctv-solution/

Public pages were inspected read-only with a browser. Patterns adapted: navy/pink light styling, a full-width hover navigation panel, dedicated product pages, sequential feature cards with a sticky illustrated workspace, and mobile navigation. User-requested additions: English/Saudi Arabic, right-to-left layout, a first-visit language choice, persistent light/dark mode, 3D-style animated stickers and captioned playable demonstrations.

No public MP4, WebM, HLS or other video-stream source was present in the inspected pages' video/source elements, embeds or loaded media resources. Their visible product demonstrations are animated interface illustrations. This implementation therefore creates its own clearly labelled concept animations and records those as local WebM clips. It does not label these clips as actual product footage, customer calls or live CCTV feeds. No pricing, capacity, certification or release claim was copied from the reference. No reference login, payment, third-party chat or external account integration is added.

`public/media/*-demo.webm` are original local browser recordings of `components/ProductVisual.tsx`. Posters and English/Arabic WebVTT captions are generated alongside the clips. They contain no customer data or real-world camera footage. `scripts/create-demo-videos.mjs` regenerates them against the local production preview; Playwright Chromium and its recording runtime are required. The raw recordings under docs/demo-recordings are local intermediates; only the named public files are served. Videos load on an explicit play action, use native controls and do not autoplay on page arrival. Text descriptions are available under each video. CSS animations offer a pause control and honor prefers-reduced-motion.

Translations are manually authored in `content/products.ar.ts`, `content/legal.ar.ts` and bilingual components. Arabic uses ar-SA and RTL; language changes load a new root document so HTML language, direction, navigation, metadata and forms agree. Hreflang and sitemap alternates connect corresponding routes. Arabic copy and legal drafts should receive native-speaker/operator review before a public release.

Preference cookies: myrlink_locale (en/ar) and myrlink_theme (light/dark), first party, SameSite=Lax, Secure on HTTPS, up to 180 days. They contain no identity or authorization state. Optional analytics remains consent-gated and unchanged. A real live stream can be added only once an approved stream URL and access/privacy requirements are supplied.
