# Figma Setup

How to build and export the Figma file so the agent can turn it into consistent code. **Everything here works on Figma's free plan.** The agent measures your exports with `tools/probe.mjs`.

The agent treats the file as a **reference**: layout, content, colour and imagery come from it exactly; the sizes of headings, text, spacing and buttons are snapped to the site's scale (`SCALE.md`). So you don't need pixel-perfect spacing in Figma. You do need to say when something is meant to be different (§4).

---

## 1. Pages and frames

- One Figma page per site page: `Home`, `About Us`, `Contact Us`.
- One **top-level frame per section**, not one giant frame per page. The agent builds a section at a time.
- Design at **1920 wide** (the size of a 27" 1080p screen). That's the base every other size is derived from (`RESPONSIVE.md`). You don't need a 2560 frame: the site scales 1920 up for 1440p and 4K.
- A **390 mobile frame** is optional but worth it for any section whose mobile layout isn't obvious (a diagram, a carousel, a complicated grid). Name it `heroSection / mobile`.
- Name desktop frames `heroSection / desktop`.
- The part before ` / ` is the **class name** the section gets in code. Use camelCase and end it with `Section`.
- Lay the two frames side by side so you can see both.

## 2. Auto layout everywhere

This matters more than anything else.

- Use **auto layout** for every stack, row and grid. Auto layout becomes flex/grid with exact gaps and padding. Freely placed layers become `position: absolute`, which breaks when the screen size changes.
- Set padding on the section frame itself, using the section step (120 at 1920). Every section the same, unless it's in the handoff's exceptions.
- Set content width with a frame of fixed max width inside the section (that becomes `.container`, 1550 by default). Same width in every section, and the header's logo lines up with it.
- Use **Fill container** / **Hug contents** deliberately: fill becomes `width: 100%` / `flex: 1`, hug becomes auto width.
- Only use absolute positioning for things that really are layered: a background image, a badge pinned to a corner, a decorative shape.

## 3. Naming layers

The agent turns layer names into class names and file names, so name the layers that matter:

- Text blocks and wrappers: camelCase, the way they'd be named in CSS: `heroTitle`, `heroLead`, `featureCard`.
- Images: kebab-case, the way the file should be named: `hero-mining-tunnel`, `client-logo-anglo`.
- Leave `Frame 4821` only on wrappers that don't need a class.

## 4. Scale page, type, colour, images

- Keep one Figma page called **Scale** with the site's roles drawn once each: Display, Statement, Title, Subtitle, Lead, Body, Quote, Label, the two buttons and the text link, at 1920, plus a strip of the spacing steps (8 16 24 32 40 48 64 80 96 and the 120 section padding). Copy the numbers from `scale.json` (`node tools/scale.mjs --table`). It takes ten minutes and makes the file and the code agree.
- Make a **text style per role** with the same names and use only those. A heading that isn't on a style gets snapped to the nearest one anyway, so a style makes the result predictable.
- If your Figma shows **variables**, make number variables for the spacing steps and use them for auto-layout gaps and padding. If not, use the spacing strip as a ruler.
- **Meant to be different?** Say so in `figma/handoff.md` under "Intentional exceptions" (a giant hero number, a tighter band). Anything not listed there is treated as drawing noise and snapped.
- Use only fonts listed in `SITE.md`. If a font isn't on Google Fonts or self-hosted, say so in the handoff.
- Use colour styles from the palette in `SITE.md`. One-off colours are fine, but they'll end up as one-off literals in code.
- Use real copy. Lorem ipsum hides line-wrap problems.
- Place final images (or close stand-ins) at the size they'll display. Mark layers you want exported as images by giving them an export setting.
- Icons: use vector layers or components, not flattened PNGs.

## 5. Components and states

- A Figma component that exists in code (a button, a card) should have the **same name as its code class**: `pillBtn`. The agent will reuse the code component instead of rebuilding it.
- Show interactive states as variants or separate frames: `pillBtn / hover`, `faqItem / open`. If a state isn't drawn, the agent follows the defaults in `SITE.md`.
- Mark anything interactive that isn't obvious (a carousel, a tab switcher) with a Figma comment.

## 6. Exporting the handoff (free plan)

The agent works from files, so export these. All of them work on the free plan.

**Reference images**
- Select the page frame (or each section frame) → Export panel → **PNG, 1x** → Export. Save as `figma/refs/<page>-desktop.png` (and `-mobile.png`).
- 1x keeps the numbers exact. If the frame is too tall for one export, export each section instead: `figma/refs/<sectionName>-desktop.png`.

**Assets**
- Logos, icons, illustrations, diagrams with effects: select the layer or group → Export → **SVG**. Untick "Outline text" only if the text should stay live.
- Photos and textures: **PNG or JPG at 2x** (the agent converts them to WebP).
- Name each export the way the file should be named (kebab-case) and put it in `assets/images/<group>/`: `brand/`, `icons/`, `graphics/`, `photos/`.
- If an illustration is clipped by its frame in the design, export the **frame** (so the crop comes with it), not the group inside it.

**Notes**
- Copy `templates/handoff.md` to `figma/handoff.md` and fill it in: fonts and their settings, colours, links, hover states, anything interactive. Five minutes here saves several rounds of fixes.
- Useful shortcut, where your Figma offers it: select a text layer → right-click → **Copy/Paste as → Copy as code → CSS**, and paste it into the handoff under that text style. It gives the exact size, line height, letter-spacing and font settings.

## 7. Handing off

Put the exports in place, then tell the agent:

> Build the home page from `figma/refs/home-desktop.png` (design width 1920). Assets are in `assets/images/`. Notes in `figma/handoff.md`. Follow FIGMA-TO-CODE.md.

If a paid plan's connector is available, add the frame link too: the agent will use one metadata call for exact positions.

For a single section, `templates/section-brief.md` has a fill-in-the-blanks version.

## 8. Checklist before handing off

- [ ] Page (or section) frames exported as PNG at 1x into `figma/refs/`.
- [ ] Every logo, icon and illustration exported as SVG, photos at 2x, named in kebab-case.
- [ ] `figma/handoff.md` filled in: fonts (with any variable-font settings), colours, links, states.
- [ ] Section frames named `<camelCaseName>Section / desktop` (and `/ mobile`), desktop at 1920.
- [ ] Text uses the role text styles from the Scale page; anything meant to be off-scale is listed under "Intentional exceptions" in the handoff.
- [ ] Auto layout used everywhere except real overlays.
- [ ] Real copy, palette colours, site fonts.
- [ ] Hover/open states drawn or noted.
