# Responsive system: 320px to 4K

One page, every screen from a 320px phone to a 4K monitor. Design happens at **1920 × 1080**. **2560 × 1440 is a primary target**, checked on every build, not an afterthought.

---

## 1. The idea in one paragraph

Below 1920 the page **steps**: fixed breakpoints, each with hand-tuned values from `scale.json`, because small screens need different layouts, not just smaller ones. Above 1920 the page **scales**: every size is in `rem`, and `global.css` grows the root font size with the window, so a 2560 or 3840 screen shows exactly the 1920 layout, bigger. That keeps the design Josh approved at 1920 pixel-identical at 1440p and 4K, with no second set of values to maintain.

## 2. Screen classes

Sizes are **browser windows in CSS px**, not screen resolutions. A maximised browser loses roughly 130px of height to the taskbar, tabs and address bar, and OS display scaling divides everything: 1440p at 150% is a 1707px-wide window.

| Class | Typical screens | Window (CSS px) | What happens | Tier |
|---|---|---|---|---|
| 4K | 27–32" 3840 × 2160 at 100% | 3840 × 2030 | Scales ×2 | scaled |
| Ultrawide | 3440 × 1440 | 3440 × 1310 | Scales by height (×1.38), content centred | scaled |
| **1440p** | **27" 2560 × 1440 at 100%** | **2560 × 1310** | **Scales ×1.33: same as 1920 on Josh's 27"** | **scaled, primary** |
| 1440p at 125% / 4K at 175% | | 2048–2194 × ~1030 | Scales ×1.07–1.14 | scaled |
| **1080p (design)** | **24–27" 1920 × 1080, 4K at 200%** | **1920 × 950** | **Exactly the design** | **base** |
| 1440p at 150% laptop | 14–16" 2560 × 1600 | 1707 × 870 | Design values, narrower margins | base |
| Laptop | 1536 × 864 (1080p at 125%), 1600 × 900 | 1536–1600 × 730–770 | Gutter 64, headings step down | ≤1600 |
| Laptop | 1440 × 900, 1366 × 768 | 1366–1440 × 650–800 | Display type steps down again | ≤1440 |
| Small laptop | 1280 × 800 | 1280 × 650 | Card rows and diagrams start to tighten | ≤1280 |
| Tablet landscape | iPad 1024 × 768 / 1180 × 820 | 1024–1180 | Nav → menu button, two columns stack | ≤1024 |
| Tablet portrait | 768–834 × 1024+ | 768 | Cards 2 → 1, compact diagrams | ≤768 |
| Phone | 390–430 wide | 390 × 844 | Mobile type and spacing, buttons shrink | ≤480 |
| Small phone | 360 Android, 320 iPhone SE (1st gen) | 320–360 | Display ×0.9, gutter 16 | ≤360 |

**The breakpoints** (always `max-width`, always this list): `1600 / 1440 / 1280 / 1024 / 768 / 480 / 360`. A site may add one stack point (e.g. 600) in `SITE.md` for a specific layout. Nothing else.

## 3. Above 1920: scaling

In `global.css`:

```css
@media (min-width: 1921px) {
  html {
    font-size: min(0.83334vw, 1.6842vh);
  }
}
```

- `0.83334vw` = 16px ÷ 1920. Width decides on normal 16:9 and 16:10 screens.
- `1.6842vh` = 16px ÷ 950 (the window height at the design size). It only wins on ultrawides, where scaling by width would make headings too tall for the window.
- Because the rule is in `global.css`, it applies to everything in `rem`. That's why **every size is in rem**, including SVG diagram widths set in CSS. A `px` size (other than a hairline) stays small on a 4K screen, which is how to spot one in a screenshot.
- If the design width isn't 1920, change both numbers: `100 / designWidth × 16 / 16` vw, `100 × 16 / (designHeight − 130)` vh.
- Images: anything shown wider than ~960 CSS px at 1920 needs a source at least 2× that, because at 4K it's drawn at 2×. Use `srcset` with a 1x and 2x WebP; SVG is free.

Why scale rather than design a wider layout? Josh designs on a 27" 1080p screen. A 27" 1440p screen is the same physical size, so scaling by 1.33 shows the page at exactly the physical size he designed it at, just sharper. A wider layout would make everything physically smaller on the screen most likely to be used.

## 4. Below 1920: stepping

Each tier gets its values from `scale.json` (type, spacing, buttons) or, for one-off sizes, from `tools/ladder.mjs`. The layout changes are fixed so every site behaves the same way:

| At | Change |
|---|---|
| ≤1600 | Container goes from fixed 1550 to full width with 64px gutters. Display type steps down. |
| ≤1440 | Display type steps down again so headlines written for 1920 keep their line breaks on 1366–1536 laptops. Two-column sections let the figure shrink (`flex: 0 1 45%`) before the text does. |
| ≤1280 | Four-card rows go to 2 × 2 or a swipe row. Wide diagrams scale down inside their column. |
| ≤1024 | Nav becomes a menu button and full-screen menu. Two-column sections stack: heading, text, figure, **button last and centred**. Figures sit centred, not top-right. |
| ≤768 | Card grids go to one column (or stay a swipe row). Diagrams switch to their compact version. |
| ≤480 | Mobile type and spacing. Large buttons shrink. Forced `<br>`s in headings are hidden. |
| ≤360 | Display ×0.9, gutters 16. Nothing may need sideways scrolling except a deliberate swipe row. |

**Diagrams**: every diagram with labels gets a wide version and a compact version (two inline SVGs, one shown per tier), not one SVG shrunk to fit. Labels must render at **11px or more** at 320 (`shoot.mjs` checks). Diagrams stay simple on phones: fewer nodes, larger labels.

**Height**: the hero (first section) must show its h1 on the first screen at every size, and anything that should fit "in view" (a video panel) is capped by height: `max-height: calc(100svh - <header> - <space>)`, with a `100vh` line before it as the fallback.

## 5. Checking

`tools/shoot.mjs` knows the screen classes:

```
node shoot.mjs --page ../index.html             # core: 2560x1310, 1920x950, 1440x800, 1024x768, 768x1024, 390x844, 320x568
node shoot.mjs --page ../index.html --set full  # all 17 classes above
```

Every build: run the core set, open **2560x1310, 1920x950, 1440x800 and 390x844** at least, and fix every line in `checks.md`. Run the full set before a hand-off that changes layout.

What to look for in the screenshots, by class:

- **2560**: identical to 1920, only bigger. Anything that didn't grow is a `px` value. Anything blurry is an image without a 2x source.
- **1920**: matches the design (`compare.mjs`).
- **1440 and 1366**: headings keep their intended breaks, no one-word last lines, figures not cramped.
- **1024**: stacked sections read heading → text → figure → centred button; figures centred.
- **390 and 320**: nothing cut off, diagram labels readable, buttons smaller but tappable (40 × 40 minimum).
