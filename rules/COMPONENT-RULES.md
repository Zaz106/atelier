# Component rules

How every item in `components/` is written. Site-kit's `BUILD-RULES.md` still applies to the sites these components land in; this file covers the library side.

## 1. Folder shape

```
components/<group>/<name>/
  <name>.html    canonical markup: every variant and state, each preceded by a comment naming it
  <name>.css     styles (tokens through var(--a-*), sizes in rem)
  <name>.js      behaviour only; omit when the component has none
  item.json      the manifest (schema/item.schema.json)
```

Groups: `actions`, `forms`, `feedback`, `overlays`, `navigation`, `display`, `media`, `widgets`. Folder and file names are kebab-case. Class names are camelCase and start with the component name (`checkbox`, `checkboxBox`, `checkboxLabel`), so two components never collide.

## 2. CSS

- Colours, radii, shadows, fonts, durations, eases and UI text sizes come only from tokens: `var(--a-accent)`, `var(--a-radius-s)`. No raw hex, no raw shadows. `cli/atelier.mjs audit` fails on them.
- Everything else is a literal `rem` value on a 0.125rem grid (2px). No `clamp()`, no `vw` sizing inside components.
- Components never set page type roles (display, statement, lead). They use the UI sizes `text-xs` to `text-l`. A card title that is a page heading uses the site's role class in the markup instead (`titleText`).
- Modifier classes, not BEM: `.button .buttonGhost`, `.alert .alertDanger`. State lives in attributes: `[aria-expanded="true"]`, `[aria-invalid="true"]`, `[data-state="open"]`, `:disabled`.
- Media queries sit directly under the rule they change, `max-width` only, at site-kit's breakpoints `1600 / 1440 / 1280 / 1024 / 768 / 480 / 360`.
- Motion: transform and opacity (plus colour and border-colour for hover). A `@media (prefers-reduced-motion: reduce)` block in every file that animates.
- Weight budget: CSS under 6 KB, JS under 4 KB per component.

## 3. HTML

- Native elements first: `<button>`, `<input type="checkbox">`, `<input type="range">`, `<details>`, `<nav>`, `<ol>` for breadcrumbs. Custom ARIA only when no native element fits, following the [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/).
- Every interactive root carries `data-component="<name>"` when it has JS.
- Icons: inline Lucide SVG copied from `icons/lucide/`, with `class="aIcon"`, `width`/`height` set, `aria-hidden="true"`, stroke width 1.75. Icon-only buttons get an `aria-label`.
- No text baked into images, no inline styles except CSS custom properties that carry data (`style="--value: 64"`).

## 4. JavaScript

- Plain ES5-compatible IIFE, like site-kit's template: find every `[data-component="<name>"]`, wire each instance, no globals.
- Keyboard first: Escape closes overlays, focus returns to the trigger, arrow keys inside menus and radio groups follow APG.
- Respect `prefers-reduced-motion`. Observe the component root, not `window`, where possible. No dependencies.

## 5. Accessibility floor

Keyboard reachable and operable, visible focus, correct role and accessible name, 4.5:1 text contrast in both modes, 3:1 for control boundaries and icons, 44 × 44px hit area for touch targets at ≤768 (use padding or a pseudo-element), and nothing conveyed by colour alone.

## 6. Done means

1. `node cli/atelier.mjs audit` passes for the item.
2. Every variant and state in `item.json` is in the `.html`.
3. It looks right in the viewer in light and dark at 390 and 1440.
4. `node cli/atelier.mjs index` has been run so search sees it.
