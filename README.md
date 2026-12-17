# Atelier

A curated, consistent design system for building whole websites with agents: tokens, a house style, components, sections and page templates, with a visual library to browse them and a CLI and MCP server so any agent can search and use them. Built on [site-kit](site-kit/README.md), which handles the scale, Figma handoff and screen-size checks.

**Phase 1 (now):** Soft style, 17 components, CLI, MCP server, viewer, agent skill. **Next:** sections and page templates, then importing from Dionysius, KonNx and the other sites. See the plan for the full roadmap.

## See it

```
node cli/atelier.mjs serve          # http://localhost:4321/viewer/
```

Browse by group, search (press `/`), open an item to see every state in light and dark at phone, tablet and desktop widths, and copy its code, its `add` command or a ready prompt for an agent. Needs Node 18+, nothing to install.

## Use it in a site

```
node cli/atelier.mjs search "account menu"
node cli/atelier.mjs add popover sidebar --to ../my-site --mode light
```

`add` copies each item and its dependencies into `components/ui/<name>/`, replaces every `var(--a-…)` token with its literal value (site-kit sites use literal CSS), and writes a portability header listing those values.

## Use it from an agent

- **Any agent:** point it at this repo; it starts at `AGENTS.md`.
- **MCP (Claude Code, Cursor, …):** `claude mcp add atelier -- node /path/to/atelier/mcp/server.mjs`. Tools: `search_items`, `get_item`, `list_items`, `get_tokens`, `get_rules`, `search_icons`.
- **Claude skill:** `skill/atelier/SKILL.md` tells Claude when and how to use the library.

## Layout

| Path | What |
|---|---|
| `tokens/soft.json` | Design tokens for the Soft style, light and dark. |
| `styles/soft/STYLE.md` | The look in words, and the slop list. |
| `components/<group>/<name>/` | `.html` (every variant and state), `.css`, `.js`, `item.json`. |
| `sections/`, `templates/` | Page blocks and page recipes (phase 2). |
| `rules/COMPONENT-RULES.md` | How items are written; `schema/item.schema.json` for manifests. |
| `icons/lucide/` | The full Lucide set (v1.94) as JSON, searchable with `icons`. |
| `index/` | Generated catalog and token CSS. Run `node cli/atelier.mjs index` after changes. |
| `cli/`, `mcp/`, `viewer/` | Tools. |
| `site-kit/` | Site-kit v3, vendored. Update it here, not from a zip. |

## Commands

`search`, `show`, `add`, `new`, `expand`, `icon`, `icons`, `audit`, `index`, `serve`. Run `node cli/atelier.mjs help` for options.
