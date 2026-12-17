# Handoff — <site name> / <page>

Copy to `figma/handoff.md` and fill in. Anything you leave blank, the agent will measure from the export or ask about once.

## Files

- Desktop export: `figma/refs/<page>-desktop.png`, design width: <1920> px
- Mobile export: `figma/refs/<page>-mobile.png` (or "desktop only")
- Assets: `assets/images/brand/`, `icons/`, `graphics/`, `photos/` (SVG for vectors, 2x PNG/JPG for photos)
- Figma link (optional, used only if connector calls are available): <link>

## Fonts

| Use | Family | Weights | Settings in Figma (variable axes, letter-spacing, line height) |
|---|---|---|---|
| Headings | <Fraunces> | <400, 400 italic> | <SOFT 0, WONK 1; -2%; 90px on 96px> |
| Body / UI | <DM Sans> | <300, 400, 500> | <opsz 14; -5%; auto> |

Paste "Copy as code → CSS" output for each text style here if your Figma offers it.

## Colours

| Role | Value |
|---|---|
| Background | |
| Text | |
| Accent | |
| … | |

## Sections, top to bottom

| # | Name (class) | Notes (background, full-bleed, anything unusual) |
|---|---|---|
| 1 | siteHeader | |
| 2 | heroSection | |

## Links and behaviour

- <Button / link text> → <URL or #anchor>
- Hover / open states not drawn: <…>
- Anything interactive (menus, accordions, carousels, video): <…>

## Intentional exceptions to the scale

Everything else is snapped to `scale.json` (one heading size, one section padding, two buttons). List only what is meant to break that, and why.

- <e.g. the stat numbers in the proof band are 140px on purpose>
- <e.g. the logo strip is a tight 48px band>

## Things to keep exactly as drawn

- <e.g. line breaks in the hero headline, the offset of the two-column section>

## Known placeholders

- <e.g. the hero panel is an empty box until the product video is ready>
