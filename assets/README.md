# MAKARA — Assets Directory

This directory contains SVG-based brand assets for the MAKARA platform.

- `logo/favicon.svg` — Square logo used as favicon and brand mark.
- `logo/logo.svg` — Full horizontal logo with wordmark.

All icons used throughout the platform are inlined as SVG in `js/main.js`
inside the `MAKARA_ICONS` object, so no separate icon files are needed.
All training/program thumbnails are generated procedurally via
`MAKARA_UTILS.thumbSVG()` to keep the project self-contained and
deployable without binary image assets.

Three.js is loaded from a CDN (`cdnjs.cloudflare.com`) only on the home
page hero, with graceful CSS fallback if it fails to load.
