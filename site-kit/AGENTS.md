# Agent instructions

Read these before editing anything in this repository, in this order:

1. `SITE.md`: this site's brand values, scale table, quirks and lessons. It wins over everything below when they disagree.
2. `SCALE.md` and `scale.json`: the type, spacing and button system. Every size on the site comes from here.
3. `RESPONSIVE.md`: the screen classes from 320 to 4K and what changes at each breakpoint.
4. `BUILD-RULES.md`: house style for every site.
5. `FIGMA-TO-CODE.md`: mandatory whenever the task involves a Figma link, a design export or a screenshot.
6. `figma/handoff.md`: the designer's notes for this site, if it exists.

Non-negotiables (full detail in the files above):

- **Figma is a reference, not a spec.** Snap every measured value to the scale (`node tools/scale.mjs --snap font 96`). One display size for every section heading, the hero included. One section padding. Two button sizes. Report anything you snapped that was more than 15% off.
- Static HTML / CSS / JS. No build step for the site, no framework, no Tailwind, no Sass, no CSS-in-JS.
- Literal CSS values in `rem`. No custom properties outside a component's own root, no `clamp()`. The one `min()` is the page scaling rule in `global.css`.
- `assets/css/scale.css` is generated from `scale.json` by `tools/scale.mjs`. Never edit it by hand.
- Breakpoints `1600 / 1440 / 1280 / 1024 / 768 / 480 / 360`, `max-width`, each media query directly under the selector it scales. Above 1920 the page scales; never add `min-width` breakpoints for big screens.
- camelCase class names. One folder per component holding its `.html`, `.css` and `.js`.
- Use the designer's exported assets. Inline SVGs keep the exported path data verbatim. Never ship images cut from a reference screenshot without saying so.
- The Figma connector is rate-limited on the free plan. Work from the designer's exports (Path A in `FIGMA-TO-CODE.md`) unless told calls are available.
- A build is not done until `tools/audit.mjs` is clean and `tools/compare.mjs` and `tools/shoot.mjs` have been run **and you have opened the images they write**, at 2560, 1920, 1440 and 390 at least.
- Do not commit unless asked.
