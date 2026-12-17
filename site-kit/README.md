# Site Kit v3

A reusable starter for static HTML / CSS / JS sites designed in Figma, refined over the KonNx and Dionysius builds. **It works on Figma's free plan.**

v3's big change: **the scale comes first and Figma second.** A site starts with a fixed set of heading, text, spacing and button sizes (`scale.json`). The Figma design is measured, then every value is snapped to that scale, so sections stay consistent even when the drawing isn't. And every build is checked at real screen sizes from 320px to 4K, with 1920 × 1080 as the design base and 2560 × 1440 as a primary target. See `CHANGES-v3.md` for what Dionysius taught us.

---

## How it works

```
scale.json  (type roles, spacing ladder, buttons, header; per site)
   │  tools/scale.mjs           → assets/css/scale.css  (shared classes, literal rem)
   ▼
Figma (free plan, 1920 frame)
   ├─ page frame as PNG at 1x         → figma/refs/<page>-desktop.png
   ├─ logos / icons / illustrations   → assets/images/<group>/ (SVG)
   └─ templates/handoff.md filled in  → figma/handoff.md
   │  tools/probe.mjs           measure the export
   │  tools/scale.mjs --snap    which role is this 96px heading? (display, 80px)
   ▼
index.html + page CSS  (scale classes for type/spacing/buttons; literals only for one-offs)
   │  tools/audit.mjs           anything off the scale?
   │  tools/compare.mjs         section-by-section diff against the 1920 export
   │  tools/shoot.mjs           2560 / 1920 / 1440 / 1024 / 768 / 390 / 320 screenshots + layout and consistency checks
   ▼
agent opens the images, fixes, re-runs → logs each miss as a lesson
```

## Files

| File | What it is |
|---|---|
| `AGENTS.md` | Entry point for any agent (Claude, Cursor). Points at the rest. |
| `SCALE.md` | The type / spacing / button system and how to snap Figma values to it. |
| `scale.json` | The scale itself. Copy to each site's root and adjust. Defaults = Dionysius v1. |
| `RESPONSIVE.md` | Screen classes from 320 to 4K, breakpoints, scaling above 1920, what to check. |
| `BUILD-RULES.md` | House style: structure, naming, CSS, JS, portability, lessons. |
| `SITE.template.md` | Copy to `SITE.md` per project: brand, scale table, quirks, lessons. |
| `FIGMA-SETUP.md` | How to set up and export the Figma file. For the designer. |
| `FIGMA-TO-CODE.md` | The step-by-step the agent follows. |
| `CHANGES-v3.md` | What changed from v2, and the Dionysius corrections behind it. |
| `core/` | `global.css` (reset + page scaling), `scale.css` (generated from the default `scale.json`), `includes.js` (partial loader). |
| `templates/` | Page, component, section brief and handoff skeletons. |
| `tools/` | Dev-only tools, never loaded by the site. |
| `examples/` | Filled-in `SITE.md` files from real builds. |

## Tools

One-off setup, from `tools/`: `npm install` (add `npx playwright install chromium` only if you have no Chrome or Edge; the tools find those by themselves, or set `CHROME_PATH`).

| Command | What it does |
|---|---|
| `node scale.mjs` | Writes `assets/css/scale.css` from `../scale.json`. Re-run whenever the scale changes. |
| `node scale.mjs --snap font 96` / `--snap space 151` | Nearest role or spacing step for a Figma value; warns when it's more than 15% away. |
| `node scale.mjs --table` | The whole scale as a Markdown table, for `SITE.md`. |
| `node audit.mjs ../assets/css/home.css` | Lists every font size, margin, padding and gap that isn't on the scale, and rules that re-type a role instead of using its class. |
| `node shoot.mjs --page ../index.html [--set full]` | Screenshots at real window sizes into `figma/shots/`, plus `checks.md`: overflow, broken images, orphans, small tap targets, tiny diagram labels, h1 below the fold, and consistency (heading sizes, section padding, content edges, button heights). |
| `node compare.mjs --page ../index.html --ref ../figma/refs/home-desktop.png --design-width 1920` | Lines each section up with the design and reports drift and % difference; writes side-by-side images to `figma/diff/`. |
| `node probe.mjs --ref … --design-width 1920 --rows …` | Measures the export: colours, edges, line pitch, gradients, close-up crops. |
| `node ladder.mjs ../figma/home.values.json` | Breakpoint values for one-off sizes that aren't scale roles (a diagram's width, a card's height). |

Pages with `data-include` partials need a server (`npx serve ..`, then `--page http://localhost:3000/`). Single pages with inline header and footer open straight from disk.

---

## Starting a new site

1. Copy this folder into the new repo root. Move `core/includes.js` to `assets/js/`, and `core/global.css` and `core/scale.css` to `assets/css/` (from then on `scale.mjs` writes to `assets/css/scale.css`).
2. Copy `SITE.template.md` to `SITE.md` and fill in the brand section.
3. Set up the scale (`SCALE.md` §4): adjust `scale.json` from the design's most common sizes, run `node tools/scale.mjs`, paste `--table` into `SITE.md`, and check a one-of-everything scratch page at 1920, 1440 and 390.
4. Export the Figma file per `FIGMA-SETUP.md` and fill in `figma/handoff.md`.
5. Tell the agent:
   > Build the home page from `figma/refs/home-desktop.png` (design width 1920). Assets are in `assets/images/`. Follow FIGMA-TO-CODE.md.

## Moving a component to another site

Copy the component folder. Its CSS opens with a `Brand values` comment listing every colour and font it uses: find-and-replace those with the new site's values. Type and spacing come from the new site's `scale.css` through the role classes in the HTML, so they adapt on their own.
