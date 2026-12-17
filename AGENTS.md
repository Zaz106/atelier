# Atelier — instructions for agents

Atelier is a curated library of tokens, styles, components, sections and page templates. Sites are built with **site-kit** (vendored in `site-kit/`): static HTML, CSS and JS, a fixed type and spacing scale, checked at real screen sizes. Atelier supplies the parts; site-kit supplies the build rules and tools.

Read in this order before building UI:

1. `styles/soft/STYLE.md` — the look (soft, quiet, one accent, Lucide icons) and the slop list to avoid.
2. `rules/COMPONENT-RULES.md` — how library items are written.
3. `site-kit/AGENTS.md` and the files it points to — how sites are built. Its rules win inside a site.

## Find before you write

Never hand-write a component the library already has. Search first:

```
node cli/atelier.mjs search "expanding header search"
node cli/atelier.mjs show search-field --code
node cli/atelier.mjs icons "invoice"            # Lucide icons by meaning
```

With the MCP server registered (`mcp/server.mjs`), use `search_items`, `get_item`, `get_tokens`, `get_rules` and `search_icons` instead.

## Recipe: idea + reference image → site

1. **Read the brief and the image.** Write the page as a list of sections, top to bottom: header, hero (split), logo row, three features, pricing, FAQ, CTA band, footer.
2. **Pick the style and template.** `soft` unless the brief says otherwise. Match a template in `templates/` if one fits.
3. **Fill each slot from the library.** Search for each section, then for the components inside it. Prefer `canonical`, then `approved`. If nothing fits, compose it from approved components and say so in your report; don't invent new colours, radii, shadows or icon sets.
4. **Set up the site with site-kit.** Copy `site-kit/` per its README, fill `SITE.md`, set `scale.json` from the design. Snap every measured value to the scale.
5. **Add items.** `node cli/atelier.mjs add <id...> --to <site> --mode light` copies each item and what it uses into `components/ui/<name>/`, with tokens baked into literal values and a portability header. Include partials with `data-include` or paste the markup you need. Keep classes, ARIA and JS hooks as they are; change content only.
6. **Brand it.** Replace the token literals with the site's brand values only where the brief asks for it (accent, fonts). Page headings use `scale.css` role classes, never component sizes.
7. **Check it.** Run site-kit's `audit.mjs`, `compare.mjs` against the reference and `shoot.mjs` at 2560, 1920, 1440 and 390, and **open the screenshots**. Fix, re-run.
8. **Report.** List the Atelier items used, anything composed new (a candidate for the library), every value snapped more than 15%, and lessons for `SITE.md`.

## Adding to the library

```
node cli/atelier.mjs new forms/switch     # scaffold, status "draft"
# write switch.html / .css / .js and item.json; use {{icon:name:size}} placeholders in the html
node cli/atelier.mjs expand switch        # inline the Lucide SVG
node cli/atelier.mjs audit switch         # must pass
node cli/atelier.mjs index                # search and the viewer see it
```

Items from outside (shadcn, 21st.dev, Figma, old sites) are rewritten to these rules first and stay `draft` until Josh approves them in the viewer. Never set `approved` yourself.

## Non-negotiables

- Tokens only for colour, radius, shadow, font, motion. Literal `rem` for the rest. No `clamp()`, no `vw` inside components.
- Lucide icons only, stroke 1.75, `aria-hidden="true"` unless the icon is the only label.
- Keyboard, focus-visible, reduced motion and 4.5:1 contrast in light **and** dark.
- Run `index` after any change. Don't commit unless asked.
