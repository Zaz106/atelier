#!/usr/bin/env node
// Atelier MCP server (stdio, JSON-RPC 2.0, no dependencies).
// Register it in Claude Code:  claude mcp add atelier -- node /path/to/atelier/mcp/server.mjs
// Cursor / others: command "node", args ["/path/to/atelier/mcp/server.mjs"].
import readline from "node:readline";
import { loadCatalog, search, getItem, readItemFiles, withDependencies, loadStyle, tokenMap, listStyles, searchIcons, iconSvg, ROOT } from "../cli/lib.mjs";
import fs from "node:fs";
import path from "node:path";

const TOOLS = [
  {
    name: "search_items",
    description: "Search the Atelier library (components, sections, templates) by what you need, e.g. 'pricing 3 tiers', 'mobile nav', 'loading state'. Returns ids, summaries and when to use each. Use this before writing any UI from scratch.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        kind: { type: "string", enum: ["component", "section", "template"] },
        group: { type: "string" },
        limit: { type: "number" },
      },
      required: ["query"],
    },
  },
  {
    name: "get_item",
    description: "Full manifest and source (html, css, js) for one item, plus the items it uses. Copy markup and classes as they are; adapt only content.",
    inputSchema: { type: "object", properties: { id: { type: "string" }, includeDependencies: { type: "boolean" } }, required: ["id"] },
  },
  {
    name: "list_items",
    description: "Every item id with its group and one-line summary. Use to get an overview before planning a page.",
    inputSchema: { type: "object", properties: { kind: { type: "string" } } },
  },
  {
    name: "get_tokens",
    description: "Design tokens for a style and mode (colours, radii, shadows, type sizes, motion), as a flat map.",
    inputSchema: { type: "object", properties: { style: { type: "string" }, mode: { type: "string", enum: ["light", "dark"] } } },
  },
  {
    name: "get_rules",
    description: "The house rules: STYLE (the Soft look), COMPONENT-RULES, and the agent recipe in AGENTS.md. Read once per task.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "search_icons",
    description: "Find Lucide icons by meaning and return inline SVG (stroke 1.75) ready to paste.",
    inputSchema: { type: "object", properties: { query: { type: "string" }, size: { type: "number" }, limit: { type: "number" } }, required: ["query"] },
  },
];

const text = (s) => ({ content: [{ type: "text", text: typeof s === "string" ? s : JSON.stringify(s, null, 2) }] });

function call(name, a = {}) {
  const items = loadCatalog().items;
  switch (name) {
    case "search_items": {
      const r = search(items, a.query, { kind: a.kind, group: a.group, limit: a.limit || 8 });
      if (!r.length) return text(`No approved item matches "${a.query}". Compose from components (list_items) and report it as a new draft.`);
      return text(r.map(({ item }) => ({ id: item.id, kind: item.kind, group: item.group, summary: item.summary, useWhen: item.useWhen, avoidWhen: item.avoidWhen, variants: item.variants })));
    }
    case "get_item": {
      const list = a.includeDependencies === false ? [getItem(items, a.id)].filter(Boolean) : withDependencies(items, a.id);
      if (!list.length) return text(`No item "${a.id}".`);
      return text(list.map((item) => ({ manifest: item, files: readItemFiles(item) })));
    }
    case "list_items":
      return text(items.filter((i) => !a.kind || i.kind === a.kind).map((i) => `${i.id} (${i.kind}/${i.group}): ${i.summary}`).join("\n"));
    case "get_tokens":
      return text({ styles: listStyles(), tokens: tokenMap(loadStyle(a.style || "soft"), a.mode || "light") });
    case "get_rules": {
      const files = ["AGENTS.md", "styles/soft/STYLE.md", "rules/COMPONENT-RULES.md"];
      return text(files.map((f) => `# ${f}\n\n${fs.readFileSync(path.join(ROOT, f), "utf8")}`).join("\n\n---\n\n"));
    }
    case "search_icons":
      return text(searchIcons(a.query, a.limit || 8).map((n) => ({ name: n, svg: iconSvg(n, a.size || 16) })));
    default:
      throw Object.assign(new Error(`Unknown tool ${name}`), { code: -32601 });
  }
}

function reply(id, result, error) {
  if (id === undefined || id === null) return;
  process.stdout.write(JSON.stringify(error ? { jsonrpc: "2.0", id, error } : { jsonrpc: "2.0", id, result }) + "\n");
}

const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return reply(null, null, { code: -32700, message: "Parse error" });
  }
  const { id, method, params = {} } = msg;
  try {
    if (method === "initialize") {
      return reply(id, {
        protocolVersion: params.protocolVersion || "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "atelier", version: "0.1.0" },
        instructions: "Atelier is the user's curated design system. Search it before writing UI, reuse items as they are, and follow get_rules.",
      });
    }
    if (method === "tools/list") return reply(id, { tools: TOOLS });
    if (method === "tools/call") return reply(id, call(params.name, params.arguments));
    if (method === "ping") return reply(id, {});
    if (method && method.startsWith("notifications/")) return;
    reply(id, null, { code: -32601, message: `Method not found: ${method}` });
  } catch (e) {
    reply(id, { content: [{ type: "text", text: `Error: ${e.message}` }], isError: true });
  }
});
