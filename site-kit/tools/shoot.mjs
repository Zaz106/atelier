#!/usr/bin/env node
/*
 * shoot.mjs — screenshot a page across real screen sizes and flag layout and consistency problems.
 *
 *   node shoot.mjs --page ../index.html                 the core set (below)
 *   node shoot.mjs --page ../index.html --set full      every screen class from 320 to 4K
 *   node shoot.mjs --page ../index.html --sizes 2560x1310,390x844
 *   node shoot.mjs --page ../index.html --widths 1920,390   (old style: height 900)
 *
 * Sizes are browser windows (CSS px), not screens: a maximised browser on a
 * 1920 x 1080 screen at 100% gets about 1920 x 950. See RESPONSIVE.md §2.
 *
 * Writes <w>x<h>.png per size (full page; --full false for the first screen only)
 * and checks.md listing, per size:
 *   Layout
 *   - horizontal overflow and the elements that cause it
 *   - images that failed to load or have no width/height
 *   - text that overflows its box; one-word last lines in headings
 *   - tap targets under 40 x 40 at 480 and below
 *   - text under 12px, and diagram (SVG) labels that render under 11px
 *   - the h1 not fully on the first screen
 *   Consistency (the checks that catch "Figma said 96 here and 80 there")
 *   - section headings (h1/h2) in more than one size
 *   - h3s in more than one size
 *   - sections whose vertical padding differs from the rest
 *   - section content whose left edge doesn't line up with the others or the header logo
 *   - more than two button heights
 * Look at every screenshot as well: the checks catch mechanical problems, not taste.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs, launch, toUrl, openPage } from "./lib.mjs";

const SETS = {
  core: "2560x1310,1920x950,1440x800,1024x768,768x1024,390x844,320x568",
  full:
    "3840x2030,3440x1310,2560x1310,2048x1030,1920x950,1707x870,1536x730,1440x800,1366x650,1280x650," +
    "1024x768,768x1024,600x960,480x900,390x844,360x740,320x568",
};

const args = parseArgs();
if (!args.page) {
  console.error("Usage: node shoot.mjs --page <file|url> [--set core|full] [--sizes 2560x1310,390x844] [--out ../figma/shots]");
  process.exit(2);
}
const sizes = (
  args.widths
    ? String(args.widths).split(",").map((w) => `${w}x900`).join(",")
    : String(args.sizes || SETS[args.set || "core"] || SETS.core)
)
  .split(",")
  .map((s) => s.split("x").map((n) => parseInt(n, 10)))
  .filter(([w, h]) => w && h);
const outDir = args.out || "../figma/shots";
mkdirSync(outDir, { recursive: true });

const browser = await launch();
const report = [`# Layout checks — ${args.page}`, ""];
let issues = 0;

for (const [width, height] of sizes) {
  const { page, problems } = await openPage(browser, toUrl(args.page), width, { height });

  const found = await page.evaluate(([w, vh]) => {
    const out = [];
    const label = (el) => {
      const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).join(".") : "";
      return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${cls}`;
    };
    const visible = (el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0;
    };
    // Something inside a scroll container is allowed to be wider than the page.
    const inScroller = (el) => {
      for (let p = el.parentElement; p; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return p !== document.body && p !== document.documentElement;
      }
      return false;
    };

    const docW = document.documentElement.scrollWidth;
    if (docW > w + 1) {
      out.push(`Horizontal overflow: page is ${docW}px wide in a ${w}px window.`);
      const culprits = [];
      document.querySelectorAll("body *").forEach((el) => {
        if (!visible(el) || inScroller(el)) return;
        const r = el.getBoundingClientRect();
        if (r.right > w + 1 || r.left < -1) culprits.push(`${label(el)} (${Math.round(r.left)}→${Math.round(r.right)}px)`);
      });
      culprits.slice(0, 8).forEach((c) => out.push(`  - ${c}`));
    }

    document.querySelectorAll("img").forEach((img) => {
      if (!img.complete || img.naturalWidth === 0) out.push(`Image failed to load: ${img.getAttribute("src")}`);
      if (!img.getAttribute("width") || !img.getAttribute("height")) out.push(`Image missing width/height: ${img.getAttribute("src")}`);
    });

    document.querySelectorAll("h1,h2,h3,h4,p,a,button,li,span,blockquote").forEach((el) => {
      if (!visible(el) || inScroller(el)) return;
      if (el.clientWidth > 2 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== "inline") {
        out.push(`Text overflows its box: ${label(el)} — "${el.textContent.trim().slice(0, 40)}"`);
      }
    });

    // Orphans: last line of a heading holding a single short word.
    document.querySelectorAll("h1,h2,h3,.statementText").forEach((el) => {
      if (!visible(el)) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
      if (rects.length < 2) return;
      const lastTop = Math.max(...rects.map((r) => Math.round(r.top)));
      const lastLine = rects.filter((r) => Math.round(r.top) === lastTop);
      const lastWidth = lastLine.reduce((s, r) => s + r.width, 0);
      const boxWidth = el.getBoundingClientRect().width;
      const words = el.textContent.trim().split(/\s+/);
      if (lastWidth < boxWidth * 0.18 && words.length > 3) {
        out.push(`Orphan word on the last line of ${label(el)}: "…${words.slice(-1)[0]}"`);
      }
    });

    if (w <= 480) {
      document.querySelectorAll("a, button").forEach((el) => {
        if (!visible(el) || inScroller(el)) return;
        const r = el.getBoundingClientRect();
        if (r.height < 40 && r.width < 40) out.push(`Small tap target (${Math.round(r.width)}×${Math.round(r.height)}): ${label(el)}`);
      });
    }
    // ---------- readability ----------
    const small = new Set();
    document.querySelectorAll("p,li,a,span,button,h1,h2,h3,h4,figcaption,label").forEach((el) => {
      if (!visible(el) || el.closest("svg")) return;
      if (!Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 12) small.add(`${label(el)} ${fs}px`);
    });
    small.forEach((s) => out.push(`Text under 12px: ${s}`));
    const tinyLabels = new Set();
    document.querySelectorAll("svg text").forEach((t) => {
      const r = t.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const svg = t.ownerSVGElement;
      if (!svg || !visible(svg)) return;
      const ctm = t.getScreenCTM();
      const size = parseFloat(getComputedStyle(t).fontSize) * (ctm ? Math.hypot(ctm.a, ctm.b) : 1);
      if (size < 11) tinyLabels.add(`${label(svg)} "${t.textContent.trim().slice(0, 24)}" renders at ${size.toFixed(1)}px`);
    });
    if (tinyLabels.size) {
      out.push(`Diagram labels under 11px (unreadable on a phone; use a compact version or let it scroll):`);
      [...tinyLabels].slice(0, 6).forEach((t) => out.push(`  - ${t}`));
    }
    const h1 = document.querySelector("h1");
    if (h1 && visible(h1) && h1.getBoundingClientRect().bottom + window.scrollY > vh) {
      out.push(`The h1 ends at ${Math.round(h1.getBoundingClientRect().bottom + window.scrollY)}px, below the first screen (${vh}px).`);
    }

    // ---------- consistency ----------
    const group = (els, fn) => {
      const m = new Map();
      els.forEach((el) => {
        const k = fn(el);
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(el);
      });
      return m;
    };
    const describe = (m) =>
      [...m.entries()].sort((a, b) => b[1].length - a[1].length).map(([k, els]) => `${k} (${els.length}: ${els.slice(0, 3).map(label).join(", ")})`).join(" · ");

    const heads = Array.from(document.querySelectorAll("main h1, main h2")).filter(visible);
    const headSizes = group(heads, (el) => getComputedStyle(el).fontSize);
    if (headSizes.size > 1) out.push(`Consistency: section headings use ${headSizes.size} sizes: ${describe(headSizes)}. One display size for every section unless SITE.md says otherwise.`);

    const h3s = Array.from(document.querySelectorAll("main h3")).filter(visible);
    const h3Sizes = group(h3s, (el) => getComputedStyle(el).fontSize);
    if (h3Sizes.size > 1) out.push(`Consistency: h3s use ${h3Sizes.size} sizes: ${describe(h3Sizes)}.`);

    const sections = Array.from(document.querySelectorAll("main > section, main > div > section")).filter(visible);
    const pads = group(sections.slice(1), (el) => {
      const s = getComputedStyle(el);
      return `${s.paddingTop} / ${s.paddingBottom}`;
    });
    if (pads.size > 1) out.push(`Consistency: section padding (top / bottom) varies: ${describe(pads)}. Sections should share class="section" (or sectionCompact).`);

    const edges = new Map();
    const logo = document.querySelector("header a img, header a svg, header [class*=brand], header [class*=logo]");
    if (logo && visible(logo)) edges.set("header logo", Math.round(logo.getBoundingClientRect().left));
    sections.forEach((sec) => {
      const first = sec.querySelector("h1, h2, h3, p");
      if (!first || !visible(first)) return;
      const cs = getComputedStyle(first);
      if (cs.textAlign === "center") return;
      edges.set(label(sec), Math.round(first.getBoundingClientRect().left));
    });
    const lefts = [...edges.values()];
    if (lefts.length > 2) {
      const mode = lefts.sort((a, b) => lefts.filter((v) => v === b).length - lefts.filter((v) => v === a).length)[0];
      const off = [...edges.entries()].filter(([, x]) => Math.abs(x - mode) > 2);
      if (off.length) out.push(`Consistency: content edge is ${mode}px, but ${off.map(([k, x]) => `${k} starts at ${x}px`).join(", ")}.`);
    }

    const btns = Array.from(document.querySelectorAll("main a[class*=Btn], main button[class*=Btn], main [class*=pill], main .button")).filter(visible);
    const btnH = group(btns, (el) => `${Math.round(el.getBoundingClientRect().height)}px`);
    if (btnH.size > 2) out.push(`Consistency: ${btnH.size} button heights: ${describe(btnH)}. Two sizes at most.`);

    return out;
  }, [width, height]);

  const name = `${width}x${height}`;
  await page.screenshot({ path: join(outDir, `${name}.png`), fullPage: args.full !== "false", animations: "disabled" });
  await page.close();

  const all = [...found, ...problems];
  issues += all.length;
  report.push(`## ${name} — ${all.length ? `${all.length} to check` : "no problems found"}`, "");
  all.forEach((line) => report.push(line.startsWith("  ") ? line : `- ${line}`));
  report.push(`Screenshot: ${outDir}/${name}.png`, "");
}

await browser.close();
writeFileSync(join(outDir, "checks.md"), report.join("\n") + "\n");
console.log(report.join("\n"));
process.exit(issues ? 1 : 0);
