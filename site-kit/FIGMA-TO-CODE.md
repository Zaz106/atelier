# Figma to Code

The procedure an agent follows to turn a Figma design into a page. Follow it in order. Do not write code from a screenshot alone, and do not call a build done until you have looked at it.

**The design is a reference, not a spec.** Measure it, then fit it to the site's scale (`SCALE.md`). The layout, order, content, colours, imagery and character come from Figma. The sizes of headings, text, spacing and buttons come from `scale.json`. Where they disagree, the scale wins and you say so in the report.

There are two ways to get the design's numbers. **Path A works on Figma's free plan and is the default.** Path B uses the Figma connector, which is rate-limited on the free plan: treat each call as scarce, and don't plan around it.

---

## 0. What you need before starting

From the designer (see `FIGMA-SETUP.md` §6, all free-plan exports):

| File | Where it goes |
|---|---|
| The page frame (1920 wide) exported as PNG at **1x** | `figma/refs/<page>-desktop.png` |
| The mobile frame, if one exists | `figma/refs/<page>-mobile.png` |
| Every logo, icon and illustration as **SVG**, photos as PNG/JPG at 2x | `assets/images/<group>/<kebab-name>.<ext>` |
| `figma/handoff.md` filled in (template in `templates/handoff.md`) | fonts, colours, links, states, notes |

If any of this is missing, ask for it once, in one list, then carry on with what you have. Don't cut assets out of the reference PNG unless the person agrees. If you must, name them `*-standin.*` and list them in your report.

## 1. Read the house rules

Read `SITE.md`, `SCALE.md`, `RESPONSIVE.md`, `BUILD-RULES.md` and `figma/handoff.md`. List the components that already exist in `components/` so you can reuse them.

## 2. Set up the scale (new site) or confirm it (existing site)

Before any section is built:

1. **New site**: measure every section heading, every section's top and bottom padding, every button and every body text in the export (§3 below). For each role, take the **most common** value, not the first or the biggest. Put those into `scale.json` (`SCALE.md` §4), run `node tools/scale.mjs`, and paste `node tools/scale.mjs --table` into `SITE.md`.
2. **Existing site**: `scale.json` already exists. Don't change it to suit one section.
3. List the outliers you found (the hero heading at 96 when the rest are 80; one section padded 273px at the bottom). They'll be snapped. Put them in the report so the designer can see them.
4. Build a scratch section with one of each role and both buttons, shoot it at 1920 / 1440 / 390, and look. Fix the scale now, not after ten sections.

## 3. Get the measurements

### Path A: from the exports (free plan, default)

The reference PNG is the source for layout and colour. Measure it with `tools/probe.mjs`. Every number it prints is already in design px:

```
cd tools
node probe.mjs --ref ../figma/refs/home-desktop.png --design-width 1920 --rows 0,0,1920,1000
```

| You need | Use |
|---|---|
| Section boundaries | `--rows` over the full width: background changes show up as bands |
| Text line positions, line height | `--rows` over the text block: the **pitch** between tops is the line height |
| Font size | Cap height ÷ the font's cap ratio (about 0.7 for DM Sans and Inter); confirm by rendering |
| Left/right edges, widths, gaps | `--cols` over a strip through the elements |
| Exact box of a button, card or image | `--bounds` around it |
| Colours | `--pick` in a flat area, never on the anti-aliased edge of text |
| Gradients | `--gradient` along the fade, then copy the stops |
| A close look | `--crop … --zoom 3 --out ../figma/probe.png`, then open the image |

Tips from real builds:
- Text colour on a dark background is usually white at an opacity: `#818181` on `#040404` is `rgba(255,255,255,0.5)`.
- Figma letter-spacing is often a % of font size: `-2%` = `-0.02em`.
- Figma's "auto" line height is about 1.3× the size for most sans fonts.
- Variable fonts with an optical-size axis (DM Sans, Fraunces, Inter): find out whether Figma pins `opsz`. A wrong `opsz` changes text width by 5–10% and moves every line break.

### Path B: through the Figma connector (only if calls are available)

1. `get_metadata` on the **page frame**: every layer's box in one call. Save it to `figma/<page>.metadata.xml`.
2. `get_design_context` on a section only where text styles or effects aren't clear from the export.
3. Skip `get_screenshot` and `download_assets` (the designer exports those).

If a call fails with a rate-limit message, stop calling and switch to Path A. Don't retry.

## 4. Snap, then write the values file

For each element, decide first: **is this a role?** Headings, statements, card titles, intro and body text, quotes, labels, buttons, section padding and the gaps between blocks are roles. Snap them:

```
node scale.mjs --snap font 96     → display (80px, .displayTitle) — 20% away
node scale.mjs --snap space 62    → stack xl (64px)
```

Only what's left (a diagram's width, an illustration offset, a card's fixed height, a photo's crop) goes in `figma/<page>.values.json`, design px, desktop first and mobile second:

```json
{
  ".realityDiagram": {
    "_source": "probe --bounds 1010,2380,760,500",
    "width": ["760px", "400px"]
  }
}
```

Snapped headings, and anything snapped more than 15%, go in a short list for the report ("Hero heading drawn at 96, built at the 80 display size like every other heading").

## 5. Map the structure

- Every section: `<section class="section <name>Section">` + `<div class="container">`. First section adds `sectionFirst`. Bands use `sectionCompact`.
- Text elements: role class + section class: `<h2 class="displayTitle scalesTitle">`.
- Reuse existing components wherever the design uses them. Buttons are always `pillBtn` / `pillBtnLarge` / `textLink`; never draw a third button because one frame shows a slightly different pill.
- Flex or grid with stack gaps for layout. Absolute positioning only for real overlays.
- Diagrams with shapes and labels: **inline SVG** with a design-px `viewBox`, a wide and a compact version (`RESPONSIVE.md` §4). Labels ≥11px at 320, strokes ≥2.
- Keep exported SVG path data verbatim when you inline it.
- Class names from the Figma layer names (camelCase). Real elements for anything interactive.

## 6. Breakpoints

Roles already carry their breakpoints (`scale.css`). For the one-off values in the values file, run `node tools/ladder.mjs figma/<page>.values.json` and paste its output under each selector.

Layout follows `RESPONSIVE.md` §4. With no mobile frame:
- Keep the designer's heading line breaks at desktop widths. Protect the last two or three words of a heading with `&nbsp;`. A forced `<br>` needs a space before it and is hidden at ≤480.
- Stack two-column sections at 1024: heading, text, figure, then the button, centred. Figures centre when stacked.
- Card rows: 4 → 2 (or a swipe row) at 1280 → 1 at 768. Shorten tall cards when they stack.
- Wide diagrams: compact version at 768. Sideways scrolling only for a deliberate swipe row.

## 7. Assets

- The designer's exported files. SVGs stay SVG with their root `width`/`height`.
- Photos: `.webp` (quality 80–85). Anything shown wider than ~960px at 1920 gets a 2x source in `srcset`, because 1440p and 4K draw it bigger.
- Every `<img>`: `width`, `height`, `decoding="async"`, `alt`. Below the fold, `loading="lazy"`.
- No Figma asset URLs in the code.

## 8. Check it (mandatory, and you must look)

From `tools/` (first time: `npm install`, see `README.md`):

```
node audit.mjs   ../assets/css/home.css
node compare.mjs --page ../index.html --ref ../figma/refs/home-desktop.png --design-width 1920
node shoot.mjs   --page ../index.html
```

1. **audit**: fix every line, or add the selector to `allow` in `scale.json` with a reason.
2. **compare**: open every `figma/diff/*-side.png`. Layout, alignment, colours, imagery and type style should match. Heights may differ where the scale replaced the drawing's spacing: that's expected, list it.
3. **shoot**: fix every line in `figma/shots/checks.md`, the Consistency lines included. Open **2560x1310, 1920x950, 1440x800, 1024x768 and 390x844**. At 2560 the page must look exactly like 1920, only bigger.
4. Fix, re-run, repeat. Three rounds at most, then report what's still off and why.

## 9. Report and learn

Tell the person, briefly: what was built; what you snapped (especially headings and section spacing) and by how much; the audit result; what the screenshots showed at 2560, 1920, 1440, 1024 and 390; anything you couldn't match and why.

For every miss you had to fix by hand, add one line under **Lessons** in `SITE.md`. If it applies to every site, add it to `BUILD-RULES.md` §6 instead.
