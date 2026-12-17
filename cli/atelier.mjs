#!/usr/bin/env node
// Atelier CLI. Run from anywhere: node <atelier>/cli/atelier.mjs <command>
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import {
  ROOT, loadItems, loadCatalog, writeIndex, search, getItem, withDependencies, readItemFiles,
  loadStyle, tokenMap, bakeTokens, auditItem, iconSvg, expandIcons, searchIcons,
} from "./lib.mjs";

const HELP = `Atelier — curated components, sections and templates for site-kit sites.

Usage: node cli/atelier.mjs <command> [options]

  search <words>            Find items. --kind component|section|template  --group forms  --all (include drafts)  --json
  show <id>                 Manifest, files and the add command for one item. --code prints the source too.
  add <id...> --to <site>   Copy items (and what they use) into a site, tokens baked to literals.
                            --style soft  --mode light|dark  --dest components/ui  --force
  new <group>/<name>        Scaffold a new draft component.
  expand [id]               Turn {{icon:name:size}} placeholders into inline Lucide SVG (all items, or one).
  icon <name> [size]        Print a Lucide icon as inline SVG.
  icons <words>             Search the 2,000 Lucide icons by name and tag.
  audit [id]                Check items against rules/COMPONENT-RULES.md.
  index                     Rebuild index/catalog.json and index/tokens-*.css. Run after any change.
  serve [--port 4321]       Serve the repo and open the viewer at /viewer/.
`;

function parse(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) args[key] = true;
      else args[key] = argv[++i];
    } else args._.push(a);
  }
  return args;
}

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

const commands = {
  search(args) {
    const query = args._.join(" ");
    if (!query) fail("Usage: search <words>");
    const results = search(loadCatalog().items, query, { kind: args.kind, group: args.group, all: !!args.all, limit: Number(args.limit || 10) });
    if (args.json) return console.log(JSON.stringify(results.map((r) => ({ id: r.item.id, score: Math.round(r.score), ...r.item })), null, 2));
    if (!results.length) return console.log(`Nothing for "${query}". Try other words, --all for drafts, or compose it from components and add it as a draft.`);
    for (const { item, score } of results) {
      console.log(`${item.id.padEnd(18)} ${item.kind.padEnd(9)} ${String(Math.round(score)).padStart(4)}  ${item.summary}`);
      console.log(`${"".padEnd(33)}use when: ${item.useWhen}`);
    }
  },

  show(args) {
    const item = getItem(loadCatalog().items, args._[0]);
    if (!item) fail(`No item "${args._[0]}".`);
    console.log(JSON.stringify(item, null, 2));
    console.log(`\nFiles: ${item.files.map((f) => `${item.path}/${f}`).join(", ")}`);
    console.log(`Add:   node cli/atelier.mjs add ${item.id} --to <site>`);
    if (args.code) for (const [f, src] of Object.entries(readItemFiles(item))) console.log(`\n----- ${f} -----\n${src}`);
  },

  add(args) {
    if (!args._.length || !args.to) fail("Usage: add <id...> --to <site folder> [--style soft] [--mode light|dark] [--dest components/ui]");
    const items = loadItems();
    const style = loadStyle(args.style || "soft");
    const mode = args.mode || "light";
    const map = tokenMap(style, mode);
    const site = path.resolve(args.to);
    const dest = args.dest || "components/ui";
    const seen = new Set();
    const list = args._.flatMap((id) => withDependencies(items, id, seen));

    for (const item of list) {
      const name = path.basename(item.path);
      const outDir = path.join(site, dest, name);
      if (fs.existsSync(outDir) && !args.force) {
        console.log(`skip  ${item.id} (${path.relative(site, outDir)} exists; --force to overwrite)`);
        continue;
      }
      fs.mkdirSync(outDir, { recursive: true });
      for (const [file, src] of Object.entries(readItemFiles(item))) {
        let out = src;
        if (file.endsWith(".css")) {
          const baked = bakeTokens(src, map);
          if (baked.missing.length) console.warn(`warn  ${file}: unknown tokens ${baked.missing.join(", ")}`);
          const values = [...baked.used.entries()].map(([k, v]) => `     ${v}  ${k}`).join("\n");
          const header = `/* ${camel(name)} — from Atelier ${item.id}@${item.version}, style ${style.name}/${mode}.\n   Brand values (replace these when porting):\n${values}\n*/\n\n`;
          out = header + baked.css;
        }
        if (file.endsWith(".html")) out = expandIcons(out) + (args["no-sentinel"] ? "" : "\n</body>\n");
        fs.writeFileSync(path.join(outDir, file), out);
      }
      console.log(`added ${item.id} -> ${path.relative(site, outDir)}`);
    }

    const siteMd = path.join(site, "SITE.md");
    if (fs.existsSync(siteMd)) {
      const rows = list.map((i) => `| ${i.title} | \`${dest}/${path.basename(i.path)}/\` | Atelier ${i.id}@${i.version} |`).join("\n");
      console.log(`\nAdd these rows to "Components in use" in SITE.md:\n${rows}`);
    }
    console.log(`\nInclude each with <div data-include="/${dest}/<name>/<name>.html"></div> or paste the markup you need from the .html file.`);
  },

  new(args) {
    const target = args._[0];
    if (!target || !target.includes("/")) fail("Usage: new <group>/<name>   e.g. new forms/switch");
    const [group, name] = target.split("/");
    const dir = path.join(ROOT, "components", group, name);
    if (fs.existsSync(dir)) fail(`${path.relative(ROOT, dir)} already exists.`);
    fs.mkdirSync(dir, { recursive: true });
    const c = camel(name);
    fs.writeFileSync(path.join(dir, `${name}.html`), `<!-- ${c} — one line on what it is.\n     Usage: … -->\n\n<!-- Default -->\n<div class="${c}">\n</div>\n`);
    fs.writeFileSync(path.join(dir, `${name}.css`), `/* ${c} — variants and states.\n   Tokens: … */\n\n.${c} {\n  font-family: var(--a-font-ui);\n}\n`);
    fs.writeFileSync(
      path.join(dir, "item.json"),
      JSON.stringify({ id: name, kind: "component", group, title: name, summary: "", aliases: [], tags: [], useWhen: "", avoidWhen: "", variants: [], states: ["default"], styles: ["soft"], a11y: "", js: false, source: { from: "own" }, status: "draft", version: "0.1.0" }, null, 2) + "\n",
    );
    console.log(`Created ${path.relative(ROOT, dir)}. Fill item.json, write the markup and CSS, then: audit ${name} && index`);
  },

  expand(args) {
    const items = loadItems().filter((i) => !args._[0] || i.id === args._[0]);
    for (const item of items) {
      for (const f of item.files.filter((f) => f.endsWith(".html"))) {
        const p = path.join(ROOT, item.path, f);
        const src = fs.readFileSync(p, "utf8");
        const out = expandIcons(src);
        if (out !== src) {
          fs.writeFileSync(p, out);
          console.log(`expanded ${item.path}/${f}`);
        }
      }
    }
  },

  icon(args) {
    console.log(iconSvg(args._[0], Number(args._[1] || 16)));
  },

  icons(args) {
    console.log(searchIcons(args._.join(" "), Number(args.limit || 20)).join("\n"));
  },

  audit(args) {
    const items = loadItems().filter((i) => !args._[0] || i.id === args._[0]);
    let failed = 0;
    for (const item of items) {
      if (item.kind === "template") continue;
      const problems = auditItem(item);
      if (problems.length) {
        failed++;
        console.log(`✗ ${item.id}`);
        for (const p of problems) console.log(`    ${p}`);
      } else console.log(`✓ ${item.id}`);
    }
    if (failed) process.exit(1);
  },

  index() {
    const { catalog, problems } = writeIndex();
    console.log(`Indexed ${catalog.items.length} items (${Object.entries(catalog.counts).map(([k, v]) => `${v} ${k}s`).join(", ")}), styles: ${catalog.styles.join(", ")}.`);
    for (const [id, p] of Object.entries(problems)) console.log(`  ${id}: ${p.join("; ")}`);
  },

  serve(args) {
    const port = Number(args.port || 4321);
    const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
    http
      .createServer((req, res) => {
        let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
        if (p === "/") p = "/viewer/";
        if (p.endsWith("/")) p += "index.html";
        const file = path.join(ROOT, path.normalize(p));
        if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
          res.writeHead(404);
          return res.end("Not found");
        }
        res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
        fs.createReadStream(file).pipe(res);
      })
      .listen(port, () => console.log(`Atelier viewer: http://localhost:${port}/viewer/`));
  },
};

const args = parse(process.argv.slice(2));
const cmd = args._.shift();
if (!cmd || cmd === "help" || args.help || !commands[cmd]) {
  console.log(HELP);
  process.exit(cmd && !commands[cmd] && cmd !== "help" ? 1 : 0);
}
try {
  await commands[cmd](args);
} catch (e) {
  fail(e.message);
}
