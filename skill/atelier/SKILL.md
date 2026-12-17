---
name: atelier
description: Use Josh's Atelier design system whenever building or changing website UI, turning an idea or reference image into a site, or adding components like cards, sidebars, alerts, popovers or search fields.
---

# Atelier

Atelier (github.com/Zaz106/atelier) is Josh's curated design system: tokens, the Soft style, components, sections and templates, built for static site-kit sites. Use it instead of writing UI from scratch or pulling from shadcn or 21st.dev.

## Get it

If the repo isn't in the workspace, clone it: `git clone https://github.com/Zaz106/atelier`. If the `atelier` MCP server is available, prefer its tools (`search_items`, `get_item`, `get_rules`, `get_tokens`, `search_icons`).

## Steps

1. Read `AGENTS.md` in the repo (or call `get_rules`). It links the style, component rules and site-kit rules.
2. Turn the brief or reference image into a top-to-bottom list of sections.
3. For every section and control, search the library first: `node cli/atelier.mjs search "<need>"`. Use approved items as they are; change content, not classes, ARIA or tokens.
4. Add them to the site with `node cli/atelier.mjs add <ids> --to <site>`; this bakes tokens to literal CSS for site-kit.
5. Build the page with site-kit's scale and rules, then run its audit, compare and shoot tools and look at the screenshots.
6. Report which items you used and anything you had to compose new, so it can be added to the library as a draft.

## Never

- Invent colours, radii, shadows or icon sets outside the tokens and Lucide.
- Mark library items as approved; only Josh does that in the viewer.
- Add gradient text, glows, glassmorphism or decorative motion (the slop list in `styles/soft/STYLE.md`).
