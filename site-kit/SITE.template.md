# SITE.md — <Site name>

Site-specific values and quirks. This file wins over `BUILD-RULES.md` when they disagree. Keep it short.

---

## Basics

- Domain: `https://www.example.com`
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
| Surface | `#ffffff` |
| Band / muted | `#cececc` |

Fonts:

| Use | Stack | Weights | Source |
|---|---|---|---|
| Headings, UI, buttons | `"Archivo", "Arial Narrow", sans-serif` | 400 / 600 / 700 | Google Fonts |
| Body | `"Calibri", "Carlito", "Segoe UI", sans-serif` | 400 / 700 | System |

## Layout

- Figma desktop frame: 1920. Mobile frame: 390 (or "desktop only").
- Reference exports: `figma/refs/<page>-desktop.png` at 1x.
- Figma plan: free (Path A in `FIGMA-TO-CODE.md`) / connector calls available (Path B).
- Breakpoints: `1600 / 1440 / 1280 / 1024 / 768 / 480 / 360` (`RESPONSIVE.md`). Above 1920 the page scales.
- Extra stack point (if any): `<600>` for <which layout>.
- Desktop nav collapses at: `1024`.
- Header: aligned to the container (default) / full-bleed with <x>px side padding.

## Scale

Source: `scale.json`; generated `assets/css/scale.css`. Paste `node tools/scale.mjs --table` here after every change.

<table>

Exceptions to the scale (also under `allow` in `scale.json`):

- <selector> — <why>

Snapped from the design (so nobody "fixes" them back):

- <e.g. hero heading drawn at 96, built at the 80 display size>

## Motion

- Entrance easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- UI transitions: `0.3s ease-in-out`.
- Default hover when Figma doesn't show one: buttons swap to the accent colour; links underline.

## Components in use

| Component | Folder | Notes |
|---|---|---|
| Header | `components/layout/header/` | |
| Footer | `components/layout/footer/` | |
| Pill button | `scale.css` | `pillBtn`, `pillBtn pillBtnLarge`; colour variants in `components/ui/pill-btn/` |

## Site quirks

Things that are true only on this site. Examples:

- Home is the only page with `<body class="homePage">` (transparent header over the hero).
- Product pages use `<body data-header-pinned>`.

## Copy

- British English in body copy (colour, aluminium, tunnelling).
- Units written as `660V`, `3.3kV`.

## Lessons

One line per miss, newest first. The agent adds these after fixing something by hand.

- 
