# Section brief

Paste this to the agent with the blanks filled in. Delete lines you don't need.

```
Build <sectionName>Section on <page path, e.g. pages/index.html> from Figma.

Desktop export: figma/refs/<sectionName>-desktop.png   (design width: 1920)
Mobile export:  figma/refs/<sectionName>-mobile.png    (or "desktop only")
Figma link:     <optional: only used if connector calls are available>

Placement: <after which section / replaces which section>
Links:     <button or link text> → <URL>
Behaviour: <anything interactive: accordion, carousel, count-up, video autoplay>
States:    <hover/open states not drawn in Figma>
Reuse:     <existing components it should use, e.g. pillBtn pillBtnLarge>
Exceptions to the scale: <anything meant to be off-scale, or "none">
Assets:    assets/images/<group>/… (exported SVG / 2x PNG); placeholders still to swap: <…>

Follow FIGMA-TO-CODE.md: snap to the scale, run audit.mjs, compare.mjs and shoot.mjs, open the images (2560, 1920, 1440, 390), and report what you snapped and what they showed.
```
