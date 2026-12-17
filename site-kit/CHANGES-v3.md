# Site kit v3: what changed and why

v3 is built from the Dionysius homepage, compared at three points:

1. **Round 1**: the first build, a faithful copy of the Figma frame (`_round1-backup/` in the repo).
2. **Round 2**: after Josh's first round of feedback.
3. **v1**: Josh's own changes on top, pushed to GitHub (commit "Livelier contact smoke, tighter footer, original icon geometry").

## What Josh corrected, and what the kit now does about it

| What happened | Why it went wrong | v3 rule |
|---|---|---|
| Round 1 copied each section's Figma spacing: section paddings (top/bottom) of 151/148, 151/162, 125/273, 93/166 and 206/167px. Every section looked slightly different. | The kit said "numbers come from the design" and treated Figma as exact. | Figma is a reference. Every value is snapped to `scale.json` first (`SCALE.md`). One `section` padding for every section, one container. |
| Round 2 introduced one rhythm, one display size and two button sizes. Josh then also moved the **hero title** onto the shared display class (it had its own 96px ladder). | The hero was drawn 20% bigger than the other headings. The build trusted that, so it got its own sizes. | One display size for every h1/h2, the hero included. `scale.mjs --snap` flags a heading 15%+ off its role. `shoot.mjs` flags headings in more than one size. |
| Josh shrank the header from 100 to 88px and the logo from 229 to 192px. | Figma's header was sized for a poster, not a sticky bar that's always on screen. | The header height is a scale value (88 / 80 / 72). Sticky chrome is sized for use, not copied. |
| Josh cut the footer padding from 152/144 to 80/56 and tightened the legal row. | Footer was treated as a full section with design offsets. | Footers and bands use `sectionCompact` (80 / 64 / 48). |
| Josh swapped the custom lime play disc for YouTube's own 68 × 48 button, same size on every screen. | A custom button for an embed is less recognisable. | Embeds keep the platform's own affordance unless the design says otherwise (BUILD-RULES §6). |
| Josh replaced the "Qualified Operational Understanding" text block in the diagram with the logo mark, removed arrowheads, thickened lines from 1.25 to 2 and the pulse from 2.25 to 3. | Text inside a small diagram core is unreadable on phones; thin lines vanish when a diagram is scaled down. | Diagrams: a wide and a compact version, labels ≥11px at 320, strokes ≥2 design px. Prefer a mark over a text block in a diagram's centre (RESPONSIVE §4). |
| Josh restored the original icon path data I had rounded when inlining the use-case icons. | Rounding SVG coordinates changes the shape subtly. | Inline SVGs keep the exported path data verbatim. |
| Josh aligned the hero title and lead to the video panel's width. | The heading and the panel below it had different edges. | `shoot.mjs` reports content whose left edge doesn't line up with the rest of the page. |
| Josh removed a forced `<br>` and protected "it&nbsp;may&nbsp;act". | Forced breaks only suit one width. | Unchanged rule, now in every heading check: protect the last two or three words, avoid forced breaks unless they're hidden on mobile. |
| Josh made the contact glow livelier (five elliptical wisps, rotation, 9–15s) and added a reduced-motion stop. | The first version was too subtle to notice. | "Light animation" means light on CPU (transform/opacity, paused off-screen), not invisible. Every animation has a `prefers-reduced-motion` rule. |
| Round 2 added 2K/3K/4K by scaling the root font above 1920. | Josh designs at 1920 on a 27" screen and wants 1440p covered. | Kept, and made explicit: `RESPONSIVE.md`. 2560 × 1440 is a primary check size. Ultrawides now scale by height, so headings don't outgrow the window. |

How far each version is from a consistent scale, measured with the new `tools/audit.mjs` against the default `scale.json`:

| Version | Off-scale values |
|---|---|
| Round 1 | 121 |
| v1 (after round 2 and Josh's changes) | 64, mostly section-specific paddings and card sizes typed by hand |
| Target for a new build | under 5, each listed in `allow` with a reason |

## New in v3

- `SCALE.md` + `scale.json` + `tools/scale.mjs`: the type, spacing and button system, decided before the first section, generated into `scale.css`.
- `tools/audit.mjs`: fails a build that uses sizes off the scale or re-types a role.
- `RESPONSIVE.md`: screen classes from 320 to 4K, what changes at each breakpoint, the scaling rule above 1920, 1440p as a primary target.
- `tools/shoot.mjs`: real window sizes (`--set core` / `--set full`, `2560x1310` style), plus consistency checks (heading sizes, section padding, content edges, button heights), diagram label size, and h1-on-first-screen.
- `core/global.css`: ultrawide-safe scaling `min(0.83334vw, 1.6842vh)`.
- Breakpoints are now `1600 / 1440 / 1280 / 1024 / 768 / 480 / 360` (1280 for small laptops; 360 replaces 420/380 so 320 phones are covered).
- `ladder.mjs` is only for one-off sizes now (diagram widths, card heights).
- `FIGMA-TO-CODE.md` gains a "set up the scale" step before any section, and a "snap" step before any CSS.
- `FIGMA-SETUP.md`: how to set up text styles and spacing in Figma (free plan) so the design and the scale agree from the start.
