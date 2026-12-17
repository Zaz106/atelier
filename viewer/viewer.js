/* Atelier viewer — reads ../index/catalog.json, renders live previews in sandboxed iframes. No build step. */
(function () {
  var ICONS = {"search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>","moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","terminal":"<path d=\"M12 19h8\"/><path d=\"m4 17 6-6-6-6\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>"};
  var ROOT = new URL("../", location.href).href;
  var GROUP_ORDER = ["actions", "forms", "feedback", "overlays", "navigation", "display", "media", "widgets"];
  var WIDTHS = [["Phone", 390], ["Tablet", 768], ["Desktop", 1440], ["Fill", 0]];
  var state = { catalog: null, width: 0, tab: null };
  var main = document.getElementById("main");
  var q = document.getElementById("q");
  var cache = {};

  function icon(name, size) {
    size = size || 16;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function mode() {
    return document.documentElement.dataset.mode || "light";
  }

  function fetchText(url) {
    if (!cache[url]) cache[url] = fetch(url, { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; });
    return cache[url];
  }

  function byId(id) {
    return state.catalog.items.find(function (i) { return i.id === id; });
  }

  function deps(item, seen) {
    seen = seen || {};
    if (!item || seen[item.id]) return [];
    seen[item.id] = true;
    var out = [];
    (item.uses || []).forEach(function (d) { out = out.concat(deps(byId(d), seen)); });
    return out.concat([item]);
  }

  /* ---------- search (same weights as cli/lib.mjs) ---------- */
  var FIELDS = [["id", 6], ["title", 6], ["aliases", 5], ["tags", 3], ["summary", 2], ["useWhen", 2], ["group", 2], ["variants", 1], ["slots", 1]];
  function tokenize(s) { return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(function (t) { return t.length > 1; }); }
  function search(query) {
    var terms = tokenize(query), phrase = query.toLowerCase().trim();
    return state.catalog.items.map(function (item) {
      var score = 0;
      FIELDS.forEach(function (f) {
        var v = item[f[0]]; if (!v) return;
        var text = (Array.isArray(v) ? v.join(" | ") : String(v)).toLowerCase();
        if (phrase && text.indexOf(phrase) > -1) score += f[1] * 3;
        var words = tokenize(text);
        terms.forEach(function (t) {
          if (words.indexOf(t) > -1) score += f[1] * 2;
          else if (words.some(function (w) { return w.indexOf(t) === 0 || t.indexOf(w) === 0; })) score += f[1];
        });
      });
      if ([item.id, item.title].concat(item.aliases || []).some(function (a) { return String(a).toLowerCase() === phrase; })) score += 30;
      return { item: item, score: score };
    }).filter(function (r) { return r.score > 0; }).sort(function (a, b) { return b.score - a.score; }).map(function (r) { return r.item; });
  }

  /* ---------- previews ---------- */
  function previewDoc(item) {
    var list = deps(item);
    var files = [];
    list.forEach(function (i) {
      var base = i.path.split("/").pop();
      files.push(fetchText(ROOT + i.path + "/" + base + ".css"));
      files.push(i.js ? fetchText(ROOT + i.path + "/" + base + ".js") : Promise.resolve(""));
    });
    var base = item.path.split("/").pop();
    files.push(fetchText(ROOT + item.path + "/" + base + ".html"));
    return Promise.all(files).then(function (r) {
      var html = r.pop();
      var css = "", js = "";
      for (var k = 0; k < r.length; k += 2) { css += r[k] + "\n"; js += r[k + 1] + "\n"; }
      return '<!DOCTYPE html><html lang="en" data-mode="' + mode() + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<base href="' + ROOT + '">' +
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500&display=swap">' +
        '<link rel="stylesheet" href="index/tokens-soft.css"><link rel="stylesheet" href="viewer/preview.css">' +
        "<style>" + css + "</style></head><body>" + html.replace(/<\/body>\s*$/, "") + "<script>" + js + "<\/script></body></html>";
    });
  }

  function fit(frame) {
    try {
      var doc = frame.contentDocument;
      frame.style.height = Math.max(224, doc.documentElement.scrollHeight) + "px";
    } catch (e) {}
  }

  /* ---------- views ---------- */
  function renderNav(activeId) {
    var groups = {};
    state.catalog.items.forEach(function (i) { (groups[i.group] = groups[i.group] || []).push(i); });
    var names = Object.keys(groups).sort(function (a, b) {
      var ia = GROUP_ORDER.indexOf(a), ib = GROUP_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    document.getElementById("groups").innerHTML = names.map(function (g) {
      return '<div><p class="groupTitle">' + esc(g) + '</p><ul class="groupList">' + groups[g].map(function (i) {
        return '<li><a class="navItem" href="#/item/' + i.id + '"' + (i.id === activeId ? ' aria-current="page"' : "") + ">" + esc(i.title) + "</a></li>";
      }).join("") + "</ul></div>";
    }).join("");
    var c = state.catalog.counts;
    document.getElementById("counts").textContent = c.component + " components · " + c.section + " sections · " + c.template + " templates";
  }

  function tile(item) {
    return '<a class="tile" href="#/item/' + item.id + '"><div class="thumb"><iframe tabindex="-1" aria-hidden="true" loading="lazy" data-id="' + item.id + '"></iframe></div>' +
      '<div class="tileBody"><p class="tileTitle">' + esc(item.title) + ' <span class="pill">' + esc(item.group) + "</span></p>" +
      '<p class="tileText">' + esc(item.summary) + "</p></div></a>";
  }

  function fillThumbs() {
    main.querySelectorAll("iframe[data-id]").forEach(function (f) {
      previewDoc(byId(f.dataset.id)).then(function (doc) { f.srcdoc = doc; });
    });
  }

  function renderHome(query) {
    var items = query ? search(query) : state.catalog.items;
    var head = query
      ? '<header class="pageHead"><span class="eyebrow">Search</span><h1 class="pageTitle">' + items.length + " result" + (items.length === 1 ? "" : "s") + " for “" + esc(query) + "”</h1></header>"
      : '<header class="pageHead"><span class="eyebrow">Library</span><h1 class="pageTitle">Components</h1><p class="pageLead">Every item is approved, tokenised and keyboard-ready. Open one to see its states in light and dark, at phone to desktop widths, and copy the code or the command that adds it to a site.</p></header>';
    main.innerHTML = head + (items.length ? '<div class="grid">' + items.map(tile).join("") + "</div>" : '<p class="empty">Nothing matches. Try another word, or compose it from components and add it as a draft.</p>');
    renderNav(null);
    fillThumbs();
  }

  function renderItem(id) {
    var item = byId(id);
    if (!item) return renderHome("");
    renderNav(id);
    var base = item.path.split("/").pop();
    var tabs = item.files.concat(["item.json"]);
    state.tab = tabs[0];
    var addCmd = "node cli/atelier.mjs add " + item.id + " --to <site>";
    var prompt = "Use the Atelier component \"" + item.id + "\" (" + item.path + "). " + item.useWhen + " Add it with: " + addCmd + ". Keep its markup, classes and ARIA; adapt only the content.";
    main.innerHTML =
      '<header class="pageHead"><span class="eyebrow">' + esc(item.group) + "</span>" +
      '<h1 class="pageTitle">' + esc(item.title) + "</h1>" +
      '<p class="pageLead">' + esc(item.summary) + "</p>" +
      '<div class="meta"><span class="pill pillSuccess">' + esc(item.status) + '</span><span class="pill">v' + esc(item.version) + "</span>" +
      (item.js ? '<span class="pill">JS</span>' : "") +
      (item.source && item.source.site ? '<span class="pill pillAccent">from ' + esc(item.source.site) + "</span>" : "") + "</div></header>" +
      '<dl class="facts"><div class="fact"><dt>Use when</dt><dd>' + esc(item.useWhen) + "</dd></div>" +
      (item.avoidWhen ? '<div class="fact"><dt>Avoid when</dt><dd>' + esc(item.avoidWhen) + "</dd></div>" : "") +
      '<div class="fact"><dt>Accessibility</dt><dd>' + esc(item.a11y) + "</dd></div></dl>" +
      '<div class="toolbar"><div class="seg" role="group" aria-label="Preview width">' +
      WIDTHS.map(function (w) { return '<button type="button" data-width="' + w[1] + '" aria-pressed="' + (state.width === w[1]) + '">' + w[0] + "</button>"; }).join("") +
      '</div><div class="actions"><button class="btn" type="button" data-copy="prompt">' + icon("sparkles", 14) + " Copy agent prompt</button>" +
      '<button class="btn btnPrimary" type="button" data-copy="add">' + icon("terminal", 14) + " Copy add command</button></div></div>" +
      '<div class="stage"><iframe title="' + esc(item.title) + ' preview" id="frame"></iframe></div>' +
      '<section class="code" aria-label="Source"><div class="tabs"><div class="tabList" role="tablist">' +
      tabs.map(function (t) { return '<button class="tab" type="button" role="tab" data-tab="' + t + '" aria-selected="' + (t === state.tab) + '">' + t + "</button>"; }).join("") +
      '</div><button class="btn" type="button" data-copy="code">' + icon("copy", 14) + ' Copy</button></div><pre id="src"></pre></section>';

    var frame = document.getElementById("frame");
    function load() {
      previewDoc(item).then(function (doc) {
        frame.onload = function () { fit(frame); setTimeout(function () { fit(frame); }, 400); };
        frame.srcdoc = doc;
      });
    }
    function setWidth(w) {
      state.width = w;
      frame.style.maxWidth = w ? w + "px" : "100%";
      main.querySelectorAll("[data-width]").forEach(function (b) { b.setAttribute("aria-pressed", String(Number(b.dataset.width) === w)); });
      setTimeout(function () { fit(frame); }, 300);
    }
    function showTab(t) {
      state.tab = t;
      main.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === t)); });
      var src = document.getElementById("src");
      if (t === "item.json") {
        var copy = {}; Object.keys(item).forEach(function (k) { if (k !== "path" && k !== "files") copy[k] = item[k]; });
        src.textContent = JSON.stringify(copy, null, 2);
      } else fetchText(ROOT + item.path + "/" + t).then(function (s) { src.textContent = s; });
    }
    main.querySelectorAll("[data-width]").forEach(function (b) { b.addEventListener("click", function () { setWidth(Number(b.dataset.width)); }); });
    main.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { showTab(b.dataset.tab); }); });
    main.querySelectorAll("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var what = b.dataset.copy;
        var text = what === "add" ? addCmd : what === "prompt" ? prompt : document.getElementById("src").textContent;
        navigator.clipboard.writeText(text).then(function () { toast("Copied"); });
      });
    });
    state.reload = load;
    setWidth(state.width);
    showTab(state.tab);
    load();
    main.focus({ preventScroll: true });
    main.scrollTop = 0;
  }

  function toast(text) {
    var t = document.querySelector(".toast") || document.body.appendChild(Object.assign(document.createElement("div"), { className: "toast", role: "status" }));
    t.textContent = text;
    t.setAttribute("data-show", "");
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.removeAttribute("data-show"); }, 1400);
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, "");
    state.reload = null;
    if (h.indexOf("item/") === 0) renderItem(decodeURIComponent(h.slice(5)));
    else renderHome(q.value.trim());
  }

  /* ---------- mode ---------- */
  var toggle = document.getElementById("modeToggle");
  function paintToggle() {
    var dark = mode() === "dark";
    toggle.innerHTML = icon(dark ? "sun" : "moon", 18);
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  toggle.addEventListener("click", function () {
    var next = mode() === "dark" ? "light" : "dark";
    document.documentElement.dataset.mode = next;
    try { localStorage.setItem("atelier:mode", next); } catch (e) {}
    paintToggle();
    if (state.reload) state.reload();
    else main.querySelectorAll("iframe[data-id]").length && fillThumbs();
  });

  /* ---------- search box ---------- */
  document.querySelector(".searchIcon").innerHTML = icon("search", 16);
  var timer;
  q.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (location.hash.indexOf("#/item/") === 0) history.replaceState(null, "", "#/");
      renderHome(q.value.trim());
    }, 120);
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (e.key === "/" && !/INPUT|TEXTAREA/.test(t.tagName)) { e.preventDefault(); q.focus(); }
    if (e.key === "Escape" && t === q) { q.value = ""; renderHome(""); }
  });

  window.addEventListener("hashchange", route);
  paintToggle();
  fetch(ROOT + "index/catalog.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (c) { c.items = c.items.filter(function (i) { return i.files && i.files.length; }); state.catalog = c; route(); })
    .catch(function () { main.innerHTML = '<p class="empty">Could not load index/catalog.json. Run <code>node cli/atelier.mjs index</code>, then <code>node cli/atelier.mjs serve</code>.</p>'; });
})();
