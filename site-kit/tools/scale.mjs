#!/usr/bin/env node
/*
 * scale.mjs — turn scale.json into core/scale.css, and answer "which scale step is this Figma value?"
 *
 *   node scale.mjs                              write ../assets/css/scale.css from ../scale.json
 *   node scale.mjs --in ../scale.json --out ../assets/css/scale.css
 *   node scale.mjs --snap font 92               nearest type role for a 92px heading
 *   node scale.mjs --snap space 110             nearest spacing step for a 110px gap
 *   node scale.mjs --table                      print the scale as Markdown (paste into SITE.md)
 *
 * The CSS it writes follows the house style: literal rem values, camelCase
 * classes, each media query directly under the rule it changes, no custom
 * properties. Run it again whenever scale.json changes; never hand-edit scale.css.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

// No browser needed, so this tool doesn't load lib.mjs (Playwright).
function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) out[a.slice(2)] = true;
      else out[a.slice(2)] = argv[++i];
    } else out._.push(a);
  }
  return out;
}

const args = parseArgs();
const inPath = resolve(args.in || "../scale.json");
const outPath = resolve(args.out || (existsSync(resolve("../assets/css")) ? "../assets/css/scale.css" : "../core/scale.css"));
const scale = JSON.parse(readFileSync(inPath, "utf8"));
const bps = scale.breakpoints;
const order = ["base", ...bps.map(String)];

// ---------- helpers ----------

const rem = (px) => {
  if (px === 0) return "0";
  const r = Math.round((px / 16) * 10000) / 10000;
  return `${r}rem`;
};

// Fill every breakpoint from the wider one above it.
function resolveSteps(steps) {
  const out = {};
  let last;
  for (const k of order) {
    if (steps[k] !== undefined) last = steps[k];
    out[k] = last;
  }
  return out;
}

// Only breakpoints where the value changes.
function changes(steps) {
  const full = resolveSteps(steps);
  const out = [];
  let prev;
  for (const k of order) {
    const v = JSON.stringify(full[k]);
    if (full[k] !== undefined && v !== prev) out.push([k, full[k]]);
    prev = v;
  }
  return out;
}

function rule(sel, decls, indent = "") {
  const body = Object.entries(decls)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([p, v]) => `${indent}  ${p}: ${v};`)
    .join("\n");
  return `${indent}${sel} {\n${body}\n${indent}}`;
}

function media(bp, inner) {
  return `@media (max-width: ${bp}px) {\n${inner}\n}`;
}

const blocks = [];
const push = (s) => blocks.push(s);
const fontOf = (key) => scale.fonts[key];

// ---------- snap mode ----------

if (args.snap) {
  const kind = args.snap;
  const value = parseFloat(args._[0]);
  if (!value) {
    console.error("Usage: node scale.mjs --snap font|space <px>");
    process.exit(2);
  }
  let options = [];
  if (kind === "font") {
    for (const [name, role] of Object.entries(scale.type)) options.push([name, role.steps.base[0], `.${role.class}`]);
  } else {
    const sp = scale.space;
    options.push(["section", sp.section.base, `.${(scale.layout || {}).sectionClass || "section"}`]);
    options.push(["sectionCompact", sp.sectionCompact.base, ".sectionCompact"]);
    for (const [name, s] of Object.entries(sp.stack)) if (!name.startsWith("_")) options.push([`stack ${name}`, s.base, "use this value"]);
  }
  options.sort((a, b) => Math.abs(a[1] - value) - Math.abs(b[1] - value));
  const [best, next] = options;
  const off = Math.abs(best[1] - value) / best[1];
  console.log(`${value}px → ${best[0]} (${best[1]}px, ${best[2]})${off > 0.15 ? `  — ${Math.round(off * 100)}% away: check with the designer or add a role` : ""}`);
  if (next) console.log(`   next closest: ${next[0]} (${next[1]}px)`);
  process.exit(0);
}

// ---------- table mode ----------

if (args.table) {
  const head = ["Role", "Class", ...order.map((k) => (k === "base" ? String(scale.designWidth) : `≤${k}`))];
  const lines = [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`];
  for (const [name, role] of Object.entries(scale.type)) {
    const full = resolveSteps(role.steps);
    lines.push(`| ${name} | .${role.class} | ${order.map((k) => `${full[k][0]}/${full[k][1]}`).join(" | ")} |`);
  }
  const sp = scale.space;
  for (const key of ["section", "sectionCompact", "gutter"]) {
    const full = resolveSteps(sp[key]);
    lines.push(`| ${key} | | ${order.map((k) => (full[k] === undefined ? "auto" : full[k])).join(" | ")} |`);
  }
  for (const [name, s] of Object.entries(sp.stack)) {
    if (name.startsWith("_")) continue;
    const full = resolveSteps(s);
    lines.push(`| stack ${name} | | ${order.map((k) => full[k]).join(" | ")} |`);
  }
  const hd = resolveSteps(scale.header.height);
  lines.push(`| header height | | ${order.map((k) => hd[k]).join(" | ")} |`);
  console.log(lines.join("\n"));
  process.exit(0);
}

// ---------- CSS ----------

const L = scale.layout || {};
const containerCls = L.containerClass || "container";
const sectionCls = L.sectionClass || "section";
const c = scale.colors;

push(`/* scale.css — the site's shared type, spacing and button scale.
   GENERATED by tools/scale.mjs from scale.json. Do not edit by hand:
   change scale.json and run \`node scale.mjs\` in tools/.

   Brand values (replace these when porting, or regenerate):
     ${c.text}  text          ${c.muted}  muted text
     ${c.accent}  accent fill   ${c.onAccent}  text on accent    ${c.hover}  button hover
     ${fontOf("display").stack} — display
     ${fontOf("text").stack} — text

   Design width ${scale.designWidth}px. Breakpoints ${bps.join(" / ")} (max-width).
   Above ${scale.designWidth}px the whole page scales from global.css. */`);

// Layout
push("/* ---------- Layout ---------- */");
{
  push(rule(`.${containerCls}`, { width: rem(scale.space.container.base), margin: "0 auto" }));
  let first = true;
  for (const [k, v] of changes(scale.space.gutter)) {
    if (k === "base" || v === undefined) continue;
    push(media(k, rule(`.${containerCls}`, first ? { width: "auto", margin: `0 ${rem(v)}` } : { margin: `0 ${rem(v)}` }, "  ")));
    first = false;
  }

  for (const [cls, key] of [[sectionCls, "section"], ["sectionCompact", "sectionCompact"]]) {
    for (const [k, v] of changes(scale.space[key])) {
      const r = rule(`.${cls}`, { padding: `${rem(v)} 0` }, k === "base" ? "" : "  ");
      push(k === "base" ? r : media(k, r));
    }
  }

  // First section sits under the sticky header: header height + section padding on top.
  const hd = resolveSteps(scale.header.height);
  const sec = resolveSteps(scale.space.section);
  let prev;
  for (const k of order) {
    const v = hd[k] + sec[k];
    if (v === prev) continue;
    const r = rule(".sectionFirst", { "padding-top": rem(v) }, k === "base" ? "" : "  ");
    push(k === "base" ? r : media(k, r));
    prev = v;
  }

  // Header bar: its side padding is the gutter, so the logo and the last nav
  // item line up with the content edge at every width.
  const gut = resolveSteps(scale.space.gutter);
  let prevH = null;
  let prevG = null;
  for (const k of order) {
    const h = hd[k];
    const g = gut[k];
    if (h === prevH && g === prevG) continue;
    const decls = {};
    if (h !== prevH) decls.height = rem(h);
    if (g !== prevG) decls.padding = g === undefined ? `0 calc((100% - ${rem(scale.space.container.base)}) / 2)` : `0 ${rem(g)}`;
    const r = rule(".headerBar", decls, k === "base" ? "" : "  ");
    push(k === "base" ? r : media(k, r));
    prevH = h;
    prevG = g;
  }
}

// Type
push("/* ---------- Type ---------- */");
for (const [name, role] of Object.entries(scale.type)) {
  const f = fontOf(role.font);
  const steps = changes(role.steps);
  push(`/* ${name}: ${role._use || ""} */`);
  for (const [k, [size, line]] of steps) {
    const decls =
      k === "base"
        ? {
            "font-family": f.stack,
            "font-variation-settings": f.settings,
            "font-style": role.style,
            "font-weight": role.weight,
            "font-size": rem(size),
            "line-height": rem(line),
            "letter-spacing": role.tracking,
          }
        : { "font-size": rem(size), "line-height": rem(line) };
    const r = rule(`.${role.class}`, decls, k === "base" ? "" : "  ");
    push(k === "base" ? r : media(k, r));
  }
}
push(rule(".mutedText", { color: c.muted }));

// Buttons
push("/* ---------- Buttons and links ---------- */");
{
  const b = scale.buttons;
  const pill = b.pill;
  const base = pill.steps.base;
  push(`/* Pill button. Two sizes: class="${pill.class}" and class="${pill.class} ${b.pillLarge.class}". The arrow never moves. */`);
  push(
    rule(`.${pill.class}`, {
      display: "inline-flex",
      "align-items": "center",
      "justify-content": "center",
      gap: rem(base.gap),
      "min-width": rem(base.minWidth),
      height: rem(base.height),
      padding: `0 ${rem(base.padX)}`,
      "border-radius": rem(pill.radius),
      background: c.accent,
      color: c.onAccent,
      "font-family": fontOf("text").stack,
      "font-size": rem(base.font),
      "line-height": "1",
      "letter-spacing": "-0.04em",
      "white-space": "nowrap",
      transition: "background-color 0.3s ease-in-out, color 0.3s ease-in-out",
    })
  );
  push(rule(`.${pill.class}:hover,\n.${pill.class}:focus-visible`, { background: c.hover }));
  push(rule(`.${pill.class}Arrow`, { flex: "none", width: rem(base.arrow), height: rem(base.arrow) }));

  const writeSize = (cls, steps, parent) => {
    for (const [k, s] of changes(steps)) {
      const ind = k === "base" ? "" : "  ";
      const r = [
        rule(`.${cls}`, { gap: rem(s.gap), "min-width": rem(s.minWidth), height: rem(s.height), padding: `0 ${rem(s.padX)}`, "font-size": rem(s.font) }, ind),
        rule(`.${cls} .${parent}Arrow`, { width: rem(s.arrow), height: rem(s.arrow) }, ind),
      ].join("\n\n");
      push(k === "base" ? r : media(k, r));
    }
  };
  for (const [k, s] of changes(pill.steps)) {
    if (k === "base") continue;
    push(media(k, [rule(`.${pill.class}`, { "min-width": rem(s.minWidth), height: rem(s.height), "font-size": rem(s.font) }, "  ")].join("\n")));
  }
  writeSize(b.pillLarge.class, b.pillLarge.steps, pill.class);

  const tl = b.textLink;
  push("/* Underlined text link with an arrow. */");
  for (const [k, s] of changes(tl.steps)) {
    const ind = k === "base" ? "" : "  ";
    const main =
      k === "base"
        ? {
            display: "inline-flex",
            "align-items": "center",
            gap: rem(s.gap),
            "padding-bottom": rem(s.underlineGap),
            "border-bottom": `1px solid ${c.text}`,
            "font-family": fontOf("text").stack,
            "font-size": rem(s.font),
            "line-height": rem(s.line),
            "letter-spacing": "-0.04em",
            color: c.text,
            "white-space": "nowrap",
            transition: "color 0.3s ease-in-out, border-color 0.3s ease-in-out",
          }
        : { gap: rem(s.gap), "padding-bottom": rem(s.underlineGap), "font-size": rem(s.font), "line-height": rem(s.line) };
    const r = [rule(`.${tl.class}`, main, ind), rule(`.${tl.class}Arrow`, { flex: "none", width: rem(s.arrow), height: rem(s.arrow) }, ind)].join("\n\n");
    push(k === "base" ? r : media(k, r));
    if (k === "base") push(rule(`.${tl.class}:hover,\n.${tl.class}:focus-visible`, { color: c.accent, "border-color": c.accent }));
  }
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, blocks.join("\n\n") + "\n");
console.log(`Wrote ${outPath} (${blocks.length} blocks) from ${inPath}`);
