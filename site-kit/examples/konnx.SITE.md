# SITE.md — KonNx (example)

Site-specific values and quirks. This file wins over `BUILD-RULES.md` when they disagree. Keep it short.

---

## Basics

- Domain: `https://www.konnx.com`
- Language: `en-GB`
- Hosting: Vercel (static)
- Later migration (if any): WordPress theme — keep partials and colocated CSS/JS so they map to template parts.

## Brand

Copy these literals exactly. They are the values listed in each component's portability header.

| Role | Value |
|---|---|
| Primary | `#263978` |
| Accent | `#ff6a14` |
| Text | `#0e1218` |
| Footer grey | `#5f5e5e` |
| Surface | `#ffffff` |
| Band / muted | `#cececc` |

Fonts:

| Use | Stack | Weights | Source |
|---|---|---|---|
| Headings, UI, buttons | `"Archivo", "Arial Narrow", sans-serif` | 400 / 600 / 700 | Google Fonts |
| Body | `"Calibri", "Carlito", "Segoe UI", sans-serif` | 400 / 700 | System |

## Layout

- Figma desktop frame: 1440. Mobile frame: 390.
- `.container` max width: `1400px` (content frame width in Figma).
- Section padding: from Figma per section (no site default).
- Breakpoints: `1600 / 1024 / 768 / 480 / 420 / 380`.
- Extra stack point: `900` for the home hero and product cards only.
- Desktop nav collapses at: `1024`.

## Motion

- Entrance easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- UI transitions: `0.3s ease-in-out`.
- Default hover when Figma doesn't show one: buttons swap to the accent colour; links underline.

## Components in use

| Component | Folder | Notes |
|---|---|---|
| Header | `components/layout/header/` | |
| Footer | `components/layout/footer/` | |
| Pill button | `components/ui/cta/` | `pillBtn btn-blue` / `pillBtn btn-white`. Never redeclare in a page sheet. |
| Map | `components/layout/map/` | Continent hover on desktop, stacked list at 1024 and below |
| Search | `components/search/` | |

## Site quirks

Things that are true only on this site. Examples:

- Home is the only page with `<body class="homePage">`: transparent fixed header over the hero, logo 3.15rem, shrinking to 2.75rem when `.is-homeSolid` is set (0.35s ease-in-out).
- Product pages use `<body data-header-pinned>` so the sticky gallery never jumps.
- The Sales & Enquiries section was removed site-wide. Enquiries go to `/pages/contact-us/#contactForm`.
- 3D models follow `docs/3d-models.md` (budgets mandatory).
- WordPress conversion later: keep `<!-- → WordPress: ... -->` comments on partials.

## Copy

- British English in body copy (colour, aluminium, tunnelling).
- Units written as `660V`, `3.3kV`.

## Lessons

- Accordions: copy the `.faqPanel` grid recipe from `pages/faqs/faqs.css`; no `max-height` tricks.
- The home intro band is the same markup and type scale as the HV/LV `introSection`; don't restyle it.
