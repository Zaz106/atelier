# SITE.md — Dionysius

Site-specific values and quirks. This file wins over `BUILD-RULES.md` when they disagree.

## Basics

- Single static page: `index.html`, opens straight from disk (header and footer are inline, no `includes.js`).
- Language: `en`.
- Design: Figma frame `Mockup · Desktop 1920` (node 939:164). Desktop only, no mobile frame.
- Reference export: `figma/refs/home-desktop.png` (1607 px wide, 0.837x; the tools scale it to 1920).
- Figma plan: free. Path A in `FIGMA-TO-CODE.md` (no connector calls).

## Brand

| Role | Value |
|---|---|
| Page / nav | `#040404` |
| Panels and cards | `#070707` (hero panel `#0c0c0c`, chips `#161616`) |
| Hero gradient | `#040404` → `#9dade4` (bottom 45% of the hero) |
| Lime (buttons / accent text) | `#b6c800` / `#b5c900` |
| Orange | `#ff5d00` (decision boundary `#f56700`) |
| Cream (contact band) | `#f3f1e9`, fading to `#ff5d00` on the right |
| Ink on lime / cream | `#151414` |
| Card body text | `#9a9590` |

Fonts (Google Fonts):

| Use | Family | Settings |
|---|---|---|
| Display headings, pull quotes | Fraunces 400 + italic | `font-variation-settings: "SOFT" 0, "WONK" 1` |
| Everything else | DM Sans 300 / 400 / 500 / 600 | `font-variation-settings: "opsz" 14` (as Figma sets it) |

## Layout

- Design at 1920. Breakpoints `1600 / 1440 / 1280 / 1024 / 768 / 480` plus a `600` stack point; above 1920 the page scales (2K / 3K / 4K).
- Header 88 / 80 / 72 tall, full-bleed (70px left padding at 1920, not aligned to the container).
- Nav collapses to a menu button at 1024. Two-column sections stack at 1024. Card rows: 4 → 2 at 1024 → 1 at 768.
- Diagrams are inline SVG in design px. The two wide ones scroll sideways on phones.

## Scale (v1, signed off Dec 2026; the defaults in site-kit v3 `scale.json`)

| Role | Class | 1920 | ≤1600 | ≤1440 | ≤1024 | ≤768 | ≤480 |
|---|---|---|---|---|---|---|---|
| display | .displayTitle | 80/90 | 68/76 | 60/68 | 52/58 | 46/52 | 38/44 |
| statement | .statementText | 60/60 | 52/54 | 52/54 | 40/44 | 36/40 | 30/34 |
| title | .infoCardTitle | 32/40 | | | 28/36 | | 26/34 |
| subtitle | .splitHeadLead | 24/31 | | | 20/28 | | 18/26 |
| lead | .sectionLead | 18/28 | | | | | 16/25 |
| body | .infoCardBody | 16/22 | | | | | 15/21 |
| section padding | .sectionSpace | 120 | 104 | | 80 | 72 | 56 |
| container | .sectionInner | 1550 | gutter 64 | | 32 | | 20 |

Snapped from the design: hero heading drawn at 96, built at the 80 display size (Josh, v1). Footer padding 152/144 → 80/56. Header 100 → 88.

## Files

- `assets/css/global.css` (reset + scaling above 1920), `assets/css/home.css` (page, including the shared type/layout/button classes; built before the kit had `scale.css`), `assets/js/home.js` (header, menu, reveals, carousel, video).
- `assets/images/brand/` `logo.svg`, `logo-small.svg` (footer mark and favicon).
- `assets/images/graphics/` the four card illustrations (SVG with embedded glow).
- `assets/images/icons/` the four use-case icons.
- `assets/images/photos/middle-power-2.webp` (made from `middle-power-2.png`, which is kept as the source).

## Copy

- Figma spells "Physcial / Spatial" in the operational reality diagram; the site uses "Physical / Spatial".
- Nav, footer and "Learn more" links point at in-page anchors or `#` placeholders; the contact button uses `mailto:hello@dionysius.ai`.

## Lessons

- (v1, Josh) Hero heading moved onto the shared display size; header and footer tightened; diagram core shows the logo mark, thicker lines; YouTube's own play button; original icon path data restored. See site-kit v3 `CHANGES-v3.md`.

- DM Sans must use `"opsz" 14` to match Figma; without it the decision statement wrapped to 3 lines instead of 4.
- Hidden `<br>` glued "Every" and "Physical" together on mobile: keep a space before every `<br>`.
- At 1440 the headlines wrapped into 4 lines with one-word lines: added a 1440 type step and let the diagrams shrink first.
- Footer link rows drifted 1px each: list items need the link's font-size and line-height.
- The hero background is a gradient to periwinkle, not flat black: sample the full height of every section.
- Fig 0.3's export is the visible stack only (140×161), not the 140×409 clipped frame: positioned at top 154px.
