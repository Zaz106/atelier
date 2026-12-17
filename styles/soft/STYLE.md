# Soft — the default style

Calm, precise and quiet. It shares a family resemblance with the Website Builder editor (neutral surfaces, one blue, Lucide icons) without copying it. Tokens: `tokens/soft.json`.

## The formula

- **Neutrals carry the page.** Every surface, border and text grey has equal RGB channels. Colour is reserved for the accent and for status.
- **One accent.** Blue for primary actions, focus, selection and links. Never a second brand colour inside a component.
- **Borders separate, shadows lift.** Resting things (cards, inputs) get a 1px low-contrast border and at most `shadow-1`. Only things that float (popovers, menus, tooltips, drawers, dialogs) get `shadow-2` / `shadow-3`.
- **Radii:** `xs` 4 for inner marks, `s` 8 for controls, `m` 12 for small cards and menus, `l` 16 for cards and panels, `xl` 24 for big surfaces, `full` for pills, switches and avatars. Nested radius = outer radius minus padding.
- **Type:** Instrument Sans (fallback Inter, system). UI text 13–16px, weights 400 and 500 only, natural tracking. Page headings come from the site's `scale.json` roles, not from components.
- **Icons:** Lucide only, stroke 1.75, 16 / 20 / 24px, `currentColor`, `aria-hidden="true"` unless the icon is the only label.
- **Motion:** 140ms for hover and press, 240ms for open and close, one ease-out curve, transform and opacity only. Every animation has a reduced-motion rule.
- **States are visible in both modes:** hover, focus-visible (2px accent ring offset 2px, or a 3px `focus` halo on inputs), active, disabled (50% opacity, no pointer), error, loading.

## Avoid (the slop list)

Gradient text, glow halos, glassmorphism by default, neon borders, animated gradients, oversized drop shadows, emoji as icons, mixed icon sets, three different greys of border on one card, and motion that runs without a reason. A component that looks good only at one width is not done.

## Dark mode

Same structure, lifted surfaces (`surface` lighter than `bg`), accents brightened for 4.5:1 on dark, shadows deeper because they read less.
