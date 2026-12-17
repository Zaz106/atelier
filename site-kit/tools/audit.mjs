#!/usr/bin/env node
/*
 * audit.mjs — check page and component CSS against scale.json.
 *
 *   node audit.mjs ../assets/css/home.css
 *   node audit.mjs ../assets/css/*.css ../components/**\/*.css --scale ../scale.json
 *
 * Reports, per file:
 *   - font-size values (rem) that are not a type role at that breakpoint
 *   - rules that copy a role's font-size + line-height instead of using its class
 *   - margin / padding / gap values (rem) that are not on the spacing scale at that breakpoint
 *     (values up to 0.75rem on a 0.125rem grid are treated as component internals and allowed)
 *   - section-level rules (selectors ending in "Section") that set their own vertical padding
 *
 * Skips: px values (SVG text and hairlines are px by design), %, em, auto, calc(),
 * @keyframes, the generated scale.css, and any selector listed under "allow" in scale.json.
 * Exit code 1 when something is found, so it can run before every hand-off.
 */

import { readFileSync } from "node:fs";
import { resolve, basename } from "node:path";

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
if (!args._.length) {
  console.error("Usage: node audit.mjs <file.css> [more.css] [--scale ../scale.json]");
  process.exit(2);
}
const scale = JSON.parse(readFileSync(resolve(args.scale || "../scale.json"), "utf8"));
const order = ["base", ...scale.breakpoints.map(String)];
const allow = Object.keys(scale.allow || {}).filter((k) => !k.startsWith("_"));

const fill = (steps) => {
  const out = {};
  let last;
  for (const k of order) {
    if (steps && steps[k] !== undefined) last = steps[k];
    out[k] = last;
  }
  return out;
};
const toRem = (px) => Math.round((px / 16) * 10000) / 10000;

// Allowed values per tier, in rem.
const tiers = {};
for (const k of order) tiers[k] = { font: new Map(), space: new Set([0]) };

for (const [name, role] of Object.entries(scale.type)) {
  const f = fill(role.steps);
  for (const k of order) tiers[k].font.set(toRem(f[k][0]), { name, cls: role.class, line: toRem(f[k][1]) });
}
for (const b of Object.values(scale.buttons)) {
  if (!b.steps) continue;
  const f = fill(b.steps);
  for (const k of order) if (!tiers[k].font.has(toRem(f[k].font))) tiers[k].font.set(toRem(f[k].font), { name: `${b.class} label`, cls: b.class, line: null });
}
const sp = scale.space;
const spaceSources = [sp.section, sp.sectionCompact, sp.gutter, scale.header.height, ...Object.entries(sp.stack).filter(([n]) => !n.startsWith("_")).map(([, v]) => v)];
for (const src of spaceSources) {
  const f = fill(src);
  for (const k of order) if (f[k] !== undefined) tiers[k].space.add(toRem(f[k]));
}
const allSpace = new Set(order.flatMap((k) => [...tiers[k].space]));

// A max-width query applies to the tier at or just above it (a site stack point at 600 sits in the 768 tier).
const tierFor = (maxWidth) => {
  if (!maxWidth) return "base";
  const bps = [...scale.breakpoints].sort((a, b) => a - b);
  const hit = bps.find((b) => b >= maxWidth);
  return hit ? String(hit) : "base";
};

// ---------- tiny CSS walker ----------

function walk(css, onDecl) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const stack = []; // { type: 'media'|'rule'|'skip', sel, maxWidth }
  let buf = "";
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") {
      const head = buf.trim();
      buf = "";
      if (head.startsWith("@media")) {
        const m = head.match(/max-width:\s*(\d+)px/);
        const min = /min-width|prefers|hover|print/.test(head) && !m;
        stack.push({ type: min ? "skip-media" : "media", maxWidth: m ? +m[1] : null, head });
      } else if (head.startsWith("@")) {
        stack.push({ type: "skip" });
      } else {
        stack.push({ type: "rule", sel: head });
      }
    } else if (ch === "}") {
      const top = stack[stack.length - 1];
      if (top && top.type === "rule") flush(top, buf);
      buf = "";
      stack.pop();
    } else if (ch === ";") {
      const top = stack[stack.length - 1];
      if (top && top.type === "rule") flush(top, buf);
      buf = "";
    } else buf += ch;
  }
  function flush(rule, text) {
    const t = text.trim();
    if (!t) return;
    const idx = t.indexOf(":");
    if (idx < 0) return;
    if (stack.some((s) => s.type === "skip" || s.type === "skip-media")) return;
    const media = [...stack].reverse().find((s) => s.type === "media");
    onDecl({ sel: rule.sel, prop: t.slice(0, idx).trim(), value: t.slice(idx + 1).trim(), maxWidth: media ? media.maxWidth : null, rule });
  }
}

// ---------- audit ----------

const SPACE_PROPS = /^(margin|padding|gap|row-gap|column-gap)(-(top|bottom|left|right|block|inline)(-(start|end))?)?$/;
let total = 0;
const report = [];

for (const file of args._) {
  if (basename(file) === "scale.css") continue;
  const css = readFileSync(resolve(file), "utf8");
  const issues = [];
  const rules = new Map(); // key sel@tier → { font, line }

  walk(css, ({ sel, prop, value, maxWidth }) => {
    if (allow.some((a) => sel.split(",").map((s) => s.trim()).includes(a))) return;
    const tier = tierFor(maxWidth);
    const where = maxWidth ? `≤${maxWidth}` : "base";
    const key = `${sel}@${where}`;

    if (prop === "font-size" || prop === "line-height") {
      const m = value.match(/^(-?[\d.]+)rem$/);
      if (!m) return;
      const r = rules.get(key) || { sel, where, tier };
      r[prop === "font-size" ? "font" : "line"] = +m[1];
      rules.set(key, r);
      if (prop === "font-size" && !tiers[tier].font.has(+m[1])) {
        const near = [...tiers[tier].font.entries()].sort((a, b) => Math.abs(a[0] - m[1]) - Math.abs(b[0] - m[1]))[0];
        issues.push(`off-scale font-size ${value} on \`${sel}\` (${where}). Nearest: ${near[1].name} ${near[0]}rem (.${near[1].cls}).`);
      }
      return;
    }

    if (SPACE_PROPS.test(prop)) {
      if (/calc|var|env|min\(|max\(/.test(value)) return;
      for (const tok of value.split(/\s+/)) {
        const m = tok.match(/^(-?[\d.]+)rem$/);
        if (!m) continue;
        const v = Math.abs(+m[1]);
        if (tiers[tier].space.has(v)) continue;
        // Component internals (icon gaps, underline offsets) under 12px on a 2px grid are fine.
        if (v <= 0.75 && Math.abs(v * 8 - Math.round(v * 8)) < 1e-6) continue;
        const hint = allSpace.has(v) ? " (on the scale, but for another breakpoint)" : "";
        const near = [...tiers[tier].space].sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
        issues.push(`off-scale ${prop} ${tok} on \`${sel}\` (${where})${hint}. Nearest step: ${near}rem (${near * 16}px).`);
      }
      if (/Section$/.test(sel.trim()) && /^padding(-top|-bottom)?$/.test(prop) && /rem/.test(value)) {
        issues.push(`\`${sel}\` (${where}) sets its own vertical padding. Use class="section" (or sectionCompact / sectionFirst) instead.`);
      }
    }
  });

  // Rules that copy a role instead of using its class.
  for (const r of rules.values()) {
    if (r.font === undefined || r.line === undefined) continue;
    const role = tiers[r.tier].font.get(r.font);
    if (role && role.line === r.line && !r.sel.includes(role.cls)) {
      issues.push(`\`${r.sel}\` (${r.where}) repeats the ${role.name} role (${r.font}/${r.line}rem). Add class="${role.cls}" in the HTML and delete these values.`);
    }
  }

  total += issues.length;
  report.push(`## ${file} — ${issues.length ? `${issues.length} to fix` : "on scale"}`, "");
  issues.forEach((i) => report.push(`- ${i}`));
  report.push("");
}

console.log(report.join("\n"));
console.log(total ? `${total} off-scale values. Fix them, or list the selector under "allow" in scale.json with the reason.` : "Everything is on the scale.");
process.exit(total ? 1 : 0);
