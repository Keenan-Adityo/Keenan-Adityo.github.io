# Keenan Adityo — Portfolio

A single-page, animated CV site for **Sad Keenanda Adityo**, built from the October CV.

![Desktop preview](assets/preview-desktop.jpg)

![Mobile preview](assets/preview-mobile.jpg)

## Run it

No build step, no dependencies. From this folder:

```bash
python3 -m http.server 4173
# or: pnpm dev
```

Then open <http://localhost:4173>.

Opening `index.html` directly also works; the Google Fonts stylesheet just needs a connection.

## Structure

```
index.html            markup + inline SVG icon sprite
css/styles.css        design system, layout, animation
js/main.js            loader, reveals, counters, tilt, cursor, menu, copy-to-clipboard
assets/favicon.svg
assets/Keenan-Adityo-CV.pdf   downloadable CV
```

## Editing content

- Copy lives directly in `index.html`, grouped by section (`#profile`, `#experience`, `#work`, `#toolkit`, `#education`, `#contact`).
- Design tokens (colour, type, spacing) are the CSS variables at the top of `css/styles.css`.
- To swap the downloadable CV, replace `assets/Keenan-Adityo-CV.pdf`.

## What's inside

- **Hero** — kinetic name reveal, drifting aurora, grain, pointer-reactive phone mockup (Dompet Netra) with rotating badge.
- **Scroll** — IntersectionObserver reveals, word-by-word statement, count-up stats, timeline line that draws with the page.
- **Work** — three CSS-built app mockups (banknote scanner, streaming catalogue, chat bot) with subtle 3D tilt.
- **Details** — preloader, scroll progress, active nav, custom cursor, magnetic buttons, marquee, copy-to-clipboard, live WIB clock.

## Notes

- Fully responsive from 320px up; the phone mock in the hero is desktop-only.
- Respects `prefers-reduced-motion` (animations lighten, loader is skipped).
- Works without JavaScript (a `<noscript>` fallback reveals all content).
- Links: GitHub, LinkedIn, email, phone, and CV download are wired up from the source CV.
