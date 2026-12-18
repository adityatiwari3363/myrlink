# Gulf Support brand assets

The user supplied three transparent 500×500 PNG logos. Original bytes are copied without retouching:

- `1000111952.png` → `public/brand/gulf-support-light.png`: purple symbol and grey wordmark for light mode.
- `1000111951.png` → `public/brand/gulf-support-dark.png`: yellow symbol and purple wordmark for dark mode.
- `1000111950.png` → `public/brand/gulf-support-mark.png`: standalone yellow symbol for the favicon, illustrated workspace and social preview.

SHA-256 comparisons confirm each copied PNG matches the original. Header/footer layout uses CSS viewports to hide the empty transparent canvas around the supplied artwork without altering the image. The favicon frames the unchanged mark in an SVG viewport on purple. PNG originals remain available in public/brand.

The provisional company name is replaced with **Gulf Support Contracting Est.**, as shown in the supplied logo. Short display name: Gulf Support. This establishes website branding, not an assertion about legal registration, certification, address or contact details. Those facts still require confirmation. Internal preference cookie names are retained so existing language/theme choices continue to work.

Image attributes are generated with Next's getImageProps and rendered without generated inline styles to maintain the existing nonce CSP. Asset sources are fixed local paths; no user-controlled file lookup, upload endpoint or remote image origin is introduced. Security review categories: 11 (React rendering/CSP), 12 (static asset handling), 21 (no remote fetch input), 30 (metadata/icons and theme variants).
