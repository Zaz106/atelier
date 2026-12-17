# Scale

The type, spacing and button system every page is built on. It exists because **the Figma file is a reference, not a spec**: a heading drawn at 96px in one frame and 80px in the next, or a section padded 151px above and 166px below, is drawing noise, not intent. Copying it faithfully is what made round 1 of Dionysius inconsistent.

So the order is: **scale first, design second.** Before any section is built, the site has a fixed set of roles (one display size, one statement size, one card-title size, …), a fixed spacing ladder and two button sizes. Every measured Figma value is snapped to the nearest role. Anything that doesn't snap is either a real new role (added on purpose) or a mistake in the drawing.

---

## 1. Files

| File | What it is |
|---|---|
| `scale.json` | The source. Every role in design px at each breakpoint. Per site, lives at the repo root. |
| `assets/css/scale.css` | Generated from `scale.json` by `tools/scale.mjs`. Never edited by hand. Linked on every page before the page CSS. |
| `tools/scale.mjs` | Writes `scale.css`; `--snap` tells you which role a Figma value belongs to; `--table` prints the scale for `SITE.md`. |
| `tools/audit.mjs` | Fails when page or component CSS uses a size that isn't on the scale, or re-types a role instead of using its class. |

House style still holds: `scale.css` is plain literal `rem` values with the media query under each rule. No custom properties, no `clamp()`, no build step for the site. The generator runs on your machine, like `ladder.mjs`; its output is checked in.

## 2. The roles

Defaults are the Dionysius v1 values Josh signed off. Change them per site in `scale.json`, not in CSS.

| Role | Class | Use | 1920 | ≤1440 | ≤1024 | ≤480 | ≤360 |
|---|---|---|---|---|---|---|---|
| display | `.displayTitle` | Every h1 and h2. **The hero uses it too.** | 80/90 | 60/68 | 52/58 | 38/44 | 34/40 |
| statement | `.statementText` | Big light-sans statements, the contact line | 60/60 | 52/54 | 40/44 | 30/34 | 28/32 |
| title | `.titleText` | h3: card and sub-section titles | 32/40 | 32/40 | 28/36 | 26/34 | 26/34 |
| subtitle | `.subtitleText` | Big intro paragraph | 24/31 | 24/31 | 20/28 | 18/26 | 18/26 |
| lead | `.leadText` | Paragraph under a heading | 18/28 | 18/28 | 18/28 | 16/25 | 16/25 |
| body | `.bodyText` | Card body, footer | 16/22 | 16/22 | 16/22 | 15/21 | 15/21 |
| quote | `.quoteText` | Pull quotes | 22/32 | 22/32 | 22/32 | 20/28 | 20/28 |
| label | `.labelText` | Figure labels, eyebrows | 12/15 | 12/15 | 12/15 | 12/15 | 12/15 |

(size/line-height in px. `node tools/scale.mjs --table` prints every breakpoint.)

Colour and margins are not part of a role: a section adds them on its own class, so `class="displayTitle realityTitle"` is the pattern. The role class sets font, size, line height, tracking; the section class sets colour, max-width, margin.

**Spacing**

| Step | 1920 | ≤1024 | ≤480 | Typical use |
|---|---|---|---|---|
| `section` | 120 (104 ≤1600) | 80 (72 ≤768) | 56 (48 ≤360) | Every section's top and bottom padding: `class="section"` |
| `sectionCompact` | 80 | 64 | 48 | Bands: footer, CTA strip, logo row |
| `sectionFirst` | header + section | | | Top padding of the first section, under the sticky header |
| stack `3xs` `2xs` `xs` | 8 / 16 / 24 | same | same | Icon gaps, label to text, paragraph to paragraph |
| stack `s` `m` | 32 / 40 | same | 24 / 32 | Heading to lead, lead to button |
| stack `l` `xl` | 48 / 64 | 40 / 56 | 32 / 40 | Heading block to content, grid gaps |
| stack `2xl` `3xl` | 80 / 96 | 64 / 72 | 48 / 56 | Content to a big diagram, between major blocks |
| container | 1550 | gutter 32 | gutter 20 (16 ≤360) | `class="container"`; gutter 64 from ≤1600 |

Stack values are used as literals in page CSS (`margin-top: 2.5rem`), not as classes. `audit.mjs` checks they're on the ladder for that breakpoint. Values up to 12px on a 2px grid (icon gaps, underline offsets) count as component internals and are always fine.

**Buttons**: two pill sizes (`pillBtn`, `pillBtn pillBtnLarge`) and one `textLink`. The large pill steps down at 1024 and 480; the arrow never moves. Width comes from `min-width` + padding, so a longer label grows the button instead of overflowing it.

**Header**: 88 / 80 ≤1024 / 72 ≤480 tall, side padding = the gutter, so the logo lines up with the content edge. A full-bleed header is allowed, but say so in `SITE.md`.

## 3. Snapping Figma values

For every text style and gap you measure (probe, handoff, or the connector):

```
cd tools
node scale.mjs --snap font 96      → 96px → display (80px, .displayTitle) — 20% away: check with the designer or add a role
node scale.mjs --snap space 151    → 151px → section (120px, .section)
```

| Result | Do |
|---|---|
| Within ~15% of a role | Use the role. Don't mention it unless it's a heading. |
| A heading 15%+ off its role (the hero drawn at 96 when the others are 80) | Use the role, and list it in the build report as "snapped". Josh confirmed in v1 that the hero should match the other headings. |
| Two sections drawn with the same role at different sizes | Use one role for both. That's the whole point. |
| Nothing fits, and it repeats (a second card style, a stat number) | Add a role to `scale.json` with a `_use` line, regenerate, say so in the report. |
| Nothing fits, used once, clearly deliberate (a giant decorative number) | Literal value on the element's class, plus an entry under `allow` in `scale.json` with the reason. |

Never add a role to rescue one section's drawing. A new role needs two uses or a reason Josh would recognise.

## 4. Setting up a new site's scale

1. Copy `scale.json` to the repo root.
2. From the design, find the **most common** size of each role, not the first one you see: measure every section heading, take the mode. Same for section padding (top and bottom of every section, take the mode) and button heights.
3. Fill in the `base` step of each role from that. Keep the breakpoint steps proportional to the Dionysius ones unless there's a mobile frame to take them from: display shrinks to ~75% at 1440, ~65% at 1024, ~48% at 480; body text barely moves.
4. Fonts and the five shared colours go in `fonts` and `colors`.
5. `node tools/scale.mjs` → `assets/css/scale.css`. `node tools/scale.mjs --table` → paste into `SITE.md`.
6. Build a scratch page with one of everything (every role, both buttons, a section) and look at it at 1920, 1440 and 390 **before** building any real section. Fix the scale there, once.

## 5. Checking

- `node tools/audit.mjs ../assets/css/home.css` before every hand-off. It must end with "Everything is on the scale", or every remaining line must be an `allow` entry.
- `node tools/shoot.mjs --page ../index.html` adds a **Consistency** block per screen size: headings in more than one size, sections with different padding, content edges that don't line up, more than two button heights.

For scale: the Dionysius v1 page (after round 2 and Josh's own fixes) still has 64 audit findings, mostly section-specific paddings and card sizes typed by hand, and the round 1 page had 121. A site built on the scale from the start should have fewer than five, all in `allow`.
