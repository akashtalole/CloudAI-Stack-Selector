/* Multi-cloud AI reference-architecture board.
 * Renders one domain (industry or function) as SVG for the chosen cloud and build mode.
 * Every option lives in the URL, so any view can be shared. */
(function () {
  "use strict";
  var CAS = window.CAS, E = CAS.engine, ui = CAS.ui, esc = ui.esc;
  ui.header("board.html");

  var DEFAULTS = { domain: CAS.domains[0].slug, uc: "", cloud: "azure", mode: "pro", view: "simplified", display: "branded",
                   shape: "lanes", flow: "on", dock: "overlay", tier: "std", fw: "" };
  var ENUMS = { cloud: ["azure", "aws", "gcp"], mode: ["pro", "low"], view: ["simplified", "detailed"], display: ["branded", "categorized"],
                shape: ["lanes", "stack"], flow: ["on", "off"], dock: ["overlay", "docked"], tier: ["eco", "std", "prem"], fw: [""].concat(CAS.fwChoices) };
  var state = readState(), lastModel = null, lastSvg = "";

  function readState() {
    var q = ui.params(), s = {};
    Object.keys(DEFAULTS).forEach(function (k) { s[k] = q.get(k) || DEFAULTS[k]; });
    if (!q.get("domain") && q.get("uc")) { var f = E.findUc(q.get("uc")); if (f) s.domain = f.d.slug; }
    if (!CAS.domains.some(function (d) { return d.slug === s.domain; })) s.domain = DEFAULTS.domain;
    Object.keys(ENUMS).forEach(function (k) { if (ENUMS[k].indexOf(s[k]) < 0) s[k] = DEFAULTS[k]; });
    if (s.uc && !domain(s.domain).ucs.some(function (u) { return u.id === s.uc; })) s.uc = "";
    return s;
  }
  function writeState() { var o = Object.assign({}, state); ui.setParams(o, Object.assign({}, DEFAULTS, { domain: null })); }
  function domain(slug) { return CAS.domains.filter(function (d) { return d.slug === (slug || state.domain); })[0]; }
  function sid() { return CAS.clouds[state.cloud][state.mode]; }
  function stack() { return CAS.stacks[sid()]; }
  function ucById(id) { return domain().ucs.filter(function (u) { return u.id === id; })[0]; }
  function opts() { return { tier: state.tier, fw: state.fw }; }

  // ---------- palette ----------
  function palette() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    return dark
      ? { bg: "#0c131d", ink: "#e5ecf4", muted: "#95a6ba", lane: "#141e2b", laneS: "#2a3a4e", tile: "#1b2738", tileS: "#33465e",
          plat: "#10233a", platS: "#5b8ff9", platInk: "#9dbcff", arrow: "#6b8299", hl: "#ff9b4a", card: "#1b2738",
          g: { src: "#94a3b8", int: "#2dd4bf", dat: "#38bdf8", ai: "#60a5fa", ag: "#a78bfa", ch: "#fb923c", dn: "#22b8cf", usr: "#f472b6", gov: "#facc15", dev: "#a3b1c2" } }
      : { bg: "#f5f7fb", ink: "#142033", muted: "#5b6b80", lane: "#ffffff", laneS: "#d5dde6", tile: "#ffffff", tileS: "#cfd8e3",
          plat: "#eef4ff", platS: "#2f6fed", platInk: "#1f4fb5", arrow: "#7d8fa3", hl: "#e2580b", card: "#ffffff",
          g: { src: "#64748b", int: "#0f9d8a", dat: "#0284c7", ai: "#2563eb", ag: "#7c3aed", ch: "#ea7a0c", dn: "#0e7490", usr: "#db2777", gov: "#b7791f", dev: "#475569" } };
  }

  // ---------- helpers ----------
  function wrap(text, maxChars, maxLines) {
    var words = String(text).split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) { if ((cur + " " + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,1}$/, "") + "…"; }
    return lines.map(function (l) { return l.length > maxChars + 1 ? l.slice(0, maxChars) + "…" : l; });
  }

  // ---------- model ----------
  function buildModel() {
    var d = domain(), S = sid(), lanes = {}, all = d.ucs.map(function (u) { return u.id; });
    CAS.lanes.concat(CAS.bands).forEach(function (l) { lanes[l.key] = { lane: l, map: {}, tiles: [] }; });
    function add(laneKey, key, tile, ucId, cap) {
      var L = lanes[laneKey], t = L.map[key];
      if (!t) { t = L.map[key] = tile; t.ucs = []; t.caps = []; L.tiles.push(t); }
      if (ucId && t.ucs.indexOf(ucId) < 0) t.ucs.push(ucId);
      if (cap && t.caps.indexOf(cap) < 0) t.caps.push(cap);
    }
    d.ucs.forEach(function (u) {
      var y = E.systems(u);
      y.up.forEach(function (sl) { add("src", "s:" + sl.text.toLowerCase(), { text: sl.text, sys: sl.ids, group: "src" }, u.id); });
      y.unmatched.forEach(function (s) { add("src", "t:" + s.toLowerCase(), { text: s, group: "src" }, u.id); });
      u.users.forEach(function (s) { add("usr", "t:" + s.toLowerCase(), { text: s, group: "usr" }, u.id); });
      var b = E.bom(u, S, opts());
      b.order.forEach(function (k) {
        b.lanes[k].list.forEach(function (it) {
          it.caps.forEach(function (c) { add(k, "p:" + it.p.id, { pid: it.p.id, group: k }, u.id, c); });
        });
      });
    });
    // label tiles
    Object.keys(lanes).forEach(function (k) {
      lanes[k].tiles.forEach(function (t) {
        if (t.sys) {
          var g = E.integ(t.sys[0], S), names = t.sys.map(function (id) { return CAS.systems[id].name.split(" (")[0]; });
          if (state.display === "branded") { t.label = names.length > 2 ? names.slice(0, 2).join(" / ") + " +" + (names.length - 2) : names.join(" / "); t.sub = t.text.split(" (")[0] + " · " + (g.native ? "native connector" : "custom API") + (g.mcp === 2 ? " · MCP" : ""); }
          else { t.label = t.text.split(" (")[0]; t.sub = names.join(" / "); }
          t.color = CAS.platforms.SYS.color; return;
        }
        if (t.text) { t.label = t.text; t.sub = ""; return; }
        var p = CAS.products[t.pid], capNames = t.caps.map(function (c) {
          if (c === "writeback") { var gi = E.integ(t.pid, S); return "Write-back · " + (gi.native ? "native connector" : "custom API") + (gi.mcp === 2 ? " · MCP" : ""); }
          return c === "industry" ? "Industry add-on" : CAS.caps[c].name; });
        if (state.display === "branded") { t.label = p.name; t.sub = capNames.join(" · "); }
        else { t.label = capNames.join(" · "); t.sub = p.name; }
        t.color = CAS.platforms[p.pf].color;
        if (CAS.lanes.concat(CAS.bands).filter(function (l) { return l.key === k; })[0].group === "gov" || k === "dev") {
          if (!t.ucs.length) t.ucs = all.slice();
        }
      });
    });
    var sel = state.uc, CAP = 8;
    Object.keys(lanes).forEach(function (k) {
      var ts = lanes[k].tiles;
      ts.sort(function (a, b) {
        var sa = sel && a.ucs.indexOf(sel) >= 0 ? 1 : 0, sb = sel && b.ucs.indexOf(sel) >= 0 ? 1 : 0;
        return sb - sa || b.ucs.length - a.ucs.length || a.label.localeCompare(b.label);
      });
      if (state.view === "simplified" && (k === "src" || k === "usr" || k === "dn") && ts.length > CAP) {
        var keep = ts.slice(0, CAP - 1), rest = ts.slice(CAP - 1), ucs = [];
        rest.forEach(function (t) { t.ucs.forEach(function (u) { if (ucs.indexOf(u) < 0) ucs.push(u); }); });
        keep.push({ label: "+" + rest.length + " more", sub: "Detailed view shows all", group: k, ucs: ucs, caps: [], more: rest });
        lanes[k].tiles = keep;
      }
    });
    return { lanes: lanes, stack: S };
  }

  // ---------- render ----------
  var geom;
  function render() {
    var d = domain(), pal = palette(), model = buildModel(), detailed = state.view === "detailed", S = stack();
    lastModel = model;
    document.body.classList.toggle("docked", state.dock === "docked");
    document.getElementById("board-title").textContent = d.name + " · AI reference architecture on " + S.name;
    document.getElementById("board-intro").textContent = d.intro + " Stack: " + S.tag + ". " + d.ucs.length + " use cases.";
    document.title = d.name + " · " + S.name + " · CloudAI Stack Selector";

    var M = 24, TW = detailed ? 210 : 180, TH = detailed ? 66 : 50, TG = 8, HDR = 36, PAD = 10, CG = 40;
    var maxChars = Math.floor((TW - 24) / 6.4), sel = state.uc, out = [];
    geom = { tiles: [] };

    function tileSvg(t, x, y, w, laneKey) {
      var active = !sel || t.ucs.indexOf(sel) >= 0, color = t.color || pal.g[t.group] || pal.g.dat;
      var subLines = t.sub ? (detailed ? 2 : 1) : 0, lines = wrap(t.label, maxChars, t.sub ? 2 : 3);
      var id = "t" + geom.tiles.length;
      geom.tiles.push({ id: id, x: x, y: y, w: w, h: TH, lane: laneKey, t: t, active: active });
      var s = '<g data-kind="tile" data-id="' + id + '" tabindex="0" role="button" aria-label="' + esc(t.label) + '" opacity="' + (active ? 1 : 0.2) + '">';
      s += '<rect class="box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + TH + '" rx="7" fill="' + pal.tile + '" stroke="' + (sel && active ? pal.hl : pal.tileS) + '" stroke-width="' + (sel && active ? 2 : 1) + '"/>';
      s += '<rect x="' + x + '" y="' + y + '" width="5" height="' + TH + '" rx="2" fill="' + color + '"/>';
      var sl = subLines ? wrap(t.sub, maxChars + 4, subLines) : [], total = lines.length + sl.length;
      var ty = y + (TH - total * 13) / 2 + 10;
      lines.forEach(function (l, i) { s += '<text x="' + (x + 13) + '" y="' + (ty + i * 13) + '" font-size="11.5" font-weight="600" fill="' + pal.ink + '">' + esc(l) + "</text>"; });
      sl.forEach(function (l, i) { s += '<text x="' + (x + 13) + '" y="' + (ty + (lines.length + i) * 13) + '" font-size="10" fill="' + pal.muted + '">' + esc(l) + "</text>"; });
      if (t.ucs.length > 1 && !t.more && laneKey !== "gov" && laneKey !== "dev") {
        s += '<circle cx="' + (x + w - 11) + '" cy="' + (y + 11) + '" r="8" fill="' + (pal.g[laneKey] || color) + '"/><text x="' + (x + w - 11) + '" y="' + (y + 14.5) + '" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">' + t.ucs.length + "</text>";
      }
      return s + "</g>";
    }
    function laneHead(l, x, y, w, h) {
      var color = pal.g[l.group];
      var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + pal.lane + '" stroke="' + pal.laneS + '"/>';
      s += '<circle cx="' + (x + 18) + '" cy="' + (y + 18) + '" r="10" fill="' + color + '"/><text x="' + (x + 18) + '" y="' + (y + 22) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#fff">' + esc(l.step || "") + "</text>";
      wrap(l.name, Math.floor((w - 44) / 6.8), 2).forEach(function (t, i) {
        s += '<text x="' + (x + 34) + '" y="' + (y + 22 + i * 14) + '" font-size="12.5" font-weight="700" fill="' + pal.ink + '">' + esc(t) + "</text>"; });
      return s;
    }
    function bandSvg(b, x, y, w) {
      var ts = model.lanes[b.key].tiles, per = Math.max(1, Math.floor((w - 2 * PAD + TG) / (TW + TG)));
      var rows = Math.max(1, Math.ceil(ts.length / per)), h = HDR + rows * (TH + TG) + PAD - TG + 4;
      var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + pal.lane + '" stroke="' + pal.g[b.group] + '" stroke-dasharray="5 4"/>';
      s += '<text x="' + (x + 14) + '" y="' + (y + 22) + '" font-size="12.5" font-weight="700" fill="' + pal.g[b.group] + '">' + esc(b.name) + "</text>";
      ts.forEach(function (t, i) { s += tileSvg(t, x + PAD + (i % per) * (TW + TG), y + HDR + Math.floor(i / per) * (TH + TG), TW, b.key); });
      return { svg: s, h: h };
    }
    // use-case strip
    function ucStrip(width) {
      var UCW = 250, UCH = 54, UCG = 10, cols = Math.max(1, Math.floor((width - 2 * M + UCG) / (UCW + UCG)));
      var w = Math.floor((width - 2 * M - (cols - 1) * UCG) / cols), s = "";
      s += '<text x="' + M + '" y="' + (M + 4) + '" font-size="11.5" font-weight="700" fill="' + pal.muted + '" letter-spacing=".06em">USE CASES · click to trace the path and estimate effort &amp; cost</text>';
      d.ucs.forEach(function (u, i) {
        var cx = M + (i % cols) * (w + UCG), cy = M + 14 + Math.floor(i / cols) * (UCH + UCG), on = sel === u.id, dim = sel && !on;
        var est = E.estimate(u, model.stack, opts());
        var lines = wrap(u.title, Math.floor((w - 64) / 6.3), 2);
        s += '<g data-kind="uc" data-uc="' + esc(u.id) + '" tabindex="0" role="button" aria-label="Use case: ' + esc(u.title) + '" opacity="' + (dim ? 0.45 : 1) + '">';
        s += '<rect class="box" x="' + cx + '" y="' + cy + '" width="' + w + '" height="' + UCH + '" rx="9" fill="' + (on ? pal.hl : pal.card) + '" stroke="' + (on ? pal.hl : pal.laneS) + '"/>';
        lines.forEach(function (l, j) { s += '<text x="' + (cx + 12) + '" y="' + (cy + 18 + j * 14) + '" font-size="12" font-weight="600" fill="' + (on ? "#fff" : pal.ink) + '">' + esc(l) + "</text>"; });
        s += '<text x="' + (cx + 12) + '" y="' + (cy + UCH - 8) + '" font-size="10.5" fill="' + (on ? "#fff" : pal.muted) + '">PoC ' + est.phases[0].weeks + "w · prod " + est.totalWeeks + "w · " + esc(E.money(est.run.total)) + "/mo</text>";
        s += '<rect x="' + (cx + w - 42) + '" y="' + (cy + 8) + '" width="32" height="18" rx="9" fill="' + (on ? "rgba(255,255,255,.25)" : pal.plat) + '"/><text x="' + (cx + w - 26) + '" y="' + (cy + 21) + '" font-size="10.5" font-weight="700" text-anchor="middle" fill="' + (on ? "#fff" : pal.platInk) + '">L' + u.aut + "</text></g>";
      });
      return { svg: s, h: 14 + Math.ceil(d.ucs.length / cols) * (UCH + UCG) + 18 };
    }
    var lanesOrder = CAS.lanes, W, H, y0;
    function colH(k) { return HDR + 8 + Math.max(1, model.lanes[k].tiles.length) * (TH + TG); }

    if (state.shape === "stack") {
      W = 1280; var strip = ucStrip(W); out.push(strip.svg); y0 = M + strip.h;
      var LBL = 180, inner = W - 2 * M, y = y0;
      lanesOrder.forEach(function (l) {
        var plat = l.platform, x = M + (plat ? 16 : 0), w = inner - (plat ? 32 : 0);
        if (l.key === "int") { geom.platTop = y; y += 40; }
        var ts = model.lanes[l.key].tiles, per = Math.max(1, Math.floor((w - LBL - PAD + TG) / (TW + TG)));
        var h = Math.max(54, Math.ceil(Math.max(1, ts.length) / per) * (TH + TG) + PAD * 2 - TG);
        out.push(laneHead(l, x, y, w, h));
        ts.forEach(function (t, i) { out.push(tileSvg(t, x + LBL + (i % per) * (TW + TG), y + PAD + Math.floor(i / per) * (TH + TG), TW, l.key)); });
        y += h + (l.key === "ch" ? 16 : 26);
        if (l.key === "ch") { geom.plat = { x: M, y: geom.platTop, w: inner, h: y - geom.platTop }; y += 26; }
      });
      CAS.bands.forEach(function (b) { var r = bandSvg(b, M, y, inner); out.push(r.svg); y += r.h + 14; });
      H = y + M;
      out.splice(1, 0, platBox(geom.plat));
    } else {
      var lw = TW + 2 * PAD, hMain = Math.max.apply(null, lanesOrder.map(function (l) { return colH(l.key); }));
      var platW = 5 * lw + 4 * CG + 32;
      W = 3 * lw + 3 * CG + platW + 2 * M; var strip2 = ucStrip(W); out.push(strip2.svg); y0 = M + strip2.h;
      var x = M, yTop = y0 + 44, xs = {};
      lanesOrder.forEach(function (l) {
        if (l.key === "int") x += 16;
        xs[l.key] = x;
        out.push(laneHead(l, x, yTop, lw, hMain));
        model.lanes[l.key].tiles.forEach(function (t, i) { out.push(tileSvg(t, x + PAD, yTop + HDR + 8 + i * (TH + TG), TW, l.key)); });
        x += lw + CG;
        if (l.key === "ch") x += 16 - CG + CG;
      });
      geom.plat = { x: xs.int - 16, y: y0, w: platW, h: (yTop - y0) + hMain + 16 };
      // arrows between lanes
      var arrows = "";
      for (var i = 0; i < lanesOrder.length - 1; i++) {
        var a = lanesOrder[i], b = lanesOrder[i + 1], ax = xs[a.key] + lw, bx = xs[b.key], ay = yTop + 18;
        arrows += '<path class="' + (state.flow === "on" ? "flow" : "") + '" d="M' + (ax + 3) + " " + ay + " L" + (bx - 6) + " " + ay + '" stroke="' + (sel ? pal.hl : pal.arrow) + '" stroke-width="2" fill="none" marker-end="url(#arr)"/>';
      }
      var yb = geom.plat.y + geom.plat.h + 18, inner2 = W - 2 * M;
      out.splice(1, 0, platBox(geom.plat));
      out.push(arrows);
      CAS.bands.forEach(function (bd) { var r = bandSvg(bd, M, yb, inner2); out.push(r.svg); yb += r.h + 14; });
      H = yb + M;
    }
    function platBox(g) {
      return '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" rx="14" fill="' + pal.plat + '" stroke="' + pal.platS + '" stroke-width="1.5"/>' +
        '<text x="' + (g.x + 16) + '" y="' + (g.y + 26) + '" font-size="14" font-weight="800" fill="' + pal.platInk + '">' + esc(S.name.toUpperCase()) + " · " + esc(S.tag) + "</text>";
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(d.name + " on " + S.name) + '" font-family="Segoe UI, system-ui, Arial, sans-serif">' +
      '<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="' + (sel ? pal.hl : pal.arrow) + '"/></marker></defs>' +
      '<rect width="100%" height="100%" fill="' + pal.bg + '"/>' + out.join("") + "</svg>";
    lastSvg = svg;
    document.getElementById("stage").innerHTML = svg;
    geom.W = W; geom.H = H;
  }

  // ---------- details panel ----------
  var panel = document.getElementById("panel"), body = document.getElementById("panel-body");
  function openPanel(html) { body.innerHTML = html; panel.hidden = false; panel.scrollTop = 0; }
  function closePanel() { panel.hidden = true; }
  document.getElementById("panel-close").addEventListener("click", function () { closePanel(); if (state.uc) { state.uc = ""; sync(); } });

  function ucPanel(u) {
    var S = sid(), e = E.estimate(u, S, opts()), st = CAS.stacks[S];
    var h = "<h2>" + esc(u.title) + "</h2><div>" + '<span class="pill">' + esc(CAS.autonomy[u.aut]) + "</span>" +
      E.patterns(u).map(function (p) { return '<span class="pill">' + esc(p) + "</span>"; }).join("") + (u.ext ? '<span class="pill">Customer-facing</span>' : "") + "</div>";
    h += "<p><b>Problem.</b> " + esc(u.problem) + "</p><p><b>Value.</b> " + esc(u.value) + "</p>";
    h += '<p class="muted" style="font-size:12.5px"><b>KPIs:</b> ' + esc(u.kpis.join(" · ")) + "</p>";
    h += '<div class="sec"><h3>Estimate on ' + esc(st.name) + ' <span class="fit ' + ui.fitClass(e.fit) + '">· ' + e.fit.label + " " + e.fit.score + "/100</span></h3>";
    h += '<div class="phase">' + e.phases.map(function (p) {
      return "<div><span>" + esc(p.name) + "</span><b>" + p.weeks + " wk</b><span>" + p.days + " person-days · team " + p.team + (p.sysDays ? " · ≈" + Math.round(p.sysDays) + "d integrations" : "") + "</span><span>" + E.money(p.cost) + "</span></div>"; }).join("") + "</div>";
    h += '<p style="margin:8px 0 2px"><b>Run cost:</b> ' + E.money(e.run.total) + "/month <span class=\"muted\">(" + E.money(e.run.low) + "–" + E.money(e.run.high) + (e.run.lic ? "; licences " + E.money(e.run.lic) : "") + ")</span><br>" +
      "<b>Modelled benefit:</b> " + E.money(e.roi.benefit) + "/month · payback " + (e.roi.payback ? e.roi.payback.toFixed(1) + " months" : "n/a") + "</p>";
    if (e.fit.gaps.length) h += '<p class="muted" style="font-size:12.5px">Fit gaps: ' + e.fit.gaps.map(function (g) { return g.cap === "external" ? "customer-facing channel" : CAS.caps[g.cap].name; }).join(", ") + "</p>";
    h += '<p><a class="btn primary" href="estimate.html?uc=' + u.id + "&stack=" + S + "&tier=" + state.tier + '">Open estimator</a> <button class="btn" id="btn-brief">Copy brief (Markdown)</button></p></div>';
    // compare stacks
    h += '<div class="sec"><h3>Compare stacks</h3><table><thead><tr><th>Stack</th><th class="num">PoC</th><th class="num">To prod</th><th class="num">Build</th><th class="num">Run/mo</th><th class="num">Fit</th></tr></thead><tbody>';
    CAS.stackOrder.forEach(function (x) {
      var ex = E.estimate(u, x, opts()), st2 = CAS.stacks[x];
      h += '<tr class="click' + (x === S ? " on" : "") + '" data-stack="' + x + '"><td>' + esc(st2.short) + '</td><td class="num">' + ex.phases[0].weeks + 'w</td><td class="num">' + ex.totalWeeks + 'w</td><td class="num">' +
        E.money(ex.buildCost) + '</td><td class="num">' + E.money(ex.run.total) + '</td><td class="num fit ' + ui.fitClass(ex.fit) + '">' + ex.fit.score + "</td></tr>";
    });
    h += '</tbody></table><p class="muted" style="font-size:12px">Click a row to switch the board. Build = PoC + MVP + production at the default blended rate.</p></div>';
    // BOM
    var b = E.bom(u, S, opts());
    if (b.fw) h += '<p style="font-size:12.5px"><b>Agent framework:</b> ' + esc(CAS.products[b.fw.id].name) + ' <span class="muted">(' + esc(CAS.fwTypes[b.fw.f.type]) + "; agent effort ×" + b.fw.ef.toFixed(2) + ")</span></p>";
    h += '<div class="sec"><h3>Bill of materials</h3>' + b.order.map(function (k) {
      var l = CAS.lanes.concat(CAS.bands).filter(function (x) { return x.key === k; })[0];
      return '<p style="margin:4px 0;font-size:12.5px"><b>' + esc(l.name.split(":")[0]) + ":</b> " + b.lanes[k].list.map(function (t) {
        return '<a href="#" data-pid="' + t.p.id + '">' + esc(t.p.name) + "</a>"; }).join(", ") + "</p>"; }).join("") + "</div>";
    h += '<div id="arch-sec"></div>' + integrationsHtml(b.sys, S) + '<div class="sec"><h3>Users</h3><p style="font-size:12.5px">' + esc(u.users.join(" · ")) + "</p></div>";
    h += '<div class="sec"><h3>FDE PoC playbook</h3><ol style="font-size:12.5px;padding-left:18px">' +
      "<li><b>Day 1–2:</b> agree the KPI baseline (" + esc(u.kpis[0]) + ") and pick 20–50 golden examples.</li>" +
      "<li><b>Day 2–4:</b> stand up " + esc(b.lanes.ag ? b.lanes.ag.list[0].p.name : st.tag) + " with " + esc((b.lanes.ai || b.lanes.dat || { list: [{ p: { name: "the model" } }] }).list[0].p.name) + " on sample data.</li>" +
      "<li><b>Day 4–7:</b> wire one read-only integration (" + esc(u.sources[0]) + ") via MCP or connector; add guardrails.</li>" +
      "<li><b>Week 2:</b> run the evaluation set, show the before/after on " + esc(u.users[0]) + "'s workflow, capture effort for the MVP plan.</li></ol>" +
      '<p style="font-size:12.5px"><b>Quickstarts:</b> ' + st.start.map(function (q) { return '<a href="' + esc(q[1]) + '" target="_blank" rel="noopener">' + esc(q[0]) + "</a>"; }).join(" · ") + "</p></div>";
    openPanel(h);
    document.getElementById("btn-brief").onclick = function () { ui.copy(E.brief(domain(), u, S, opts()), "Brief copied as Markdown"); };
    ui.archifySection(document.getElementById("arch-sec"), domain(), u, S, opts());
    body.querySelectorAll("tr[data-stack]").forEach(function (tr) { tr.onclick = function () {
      var st3 = CAS.stacks[tr.dataset.stack]; state.cloud = st3.cloud; state.mode = st3.mode; sync(); }; });
    bindPid();
  }
  /* Upstream / downstream integrations for one use case on the current stack. */
  function integrationsHtml(y, S) {
    if (!y.up.length && !y.down.length && !y.unmatched.length) return "";
    var st = CAS.stacks[S];
    function row(id, dir) {
      var g = E.integ(id, S), sy = CAS.systems[id];
      return '<tr><td><a href="#" data-pid="' + id + '">' + esc(sy.name) + '</a><br><span class="muted" style="font-size:11px">' + esc(dir) + '</span></td><td style="font-size:12px">' +
        (g.native ? "<b>Native</b> · " : "<b>Custom</b> · ") + esc(g.how) + "</td><td>" + ["—", "○", "●"][g.mcp] + "</td><td>" + (g.a2a ? "●" : "—") + "</td></tr>";
    }
    var h = '<div class="sec"><h3>Integrations on ' + esc(st.short) + '</h3><table><thead><tr><th>System</th><th>How</th><th title="MCP server: ● vendor, ○ community or preview">MCP</th><th>A2A</th></tr></thead><tbody>';
    y.up.forEach(function (sl) {
      h += row(sl.ids[0], "Source · " + sl.text.split(" (")[0] + (y.down.indexOf(sl.ids[0]) >= 0 ? " · write-back" : "") +
        (sl.ids.length > 1 ? " · or " + sl.ids.slice(1).map(function (x) { return CAS.systems[x].name.split(" (")[0]; }).join(", ") : ""));
    });
    var upIds = y.up.map(function (sl) { return sl.ids[0]; });
    y.down.forEach(function (id) { if (upIds.indexOf(id) < 0) h += row(id, "Write-back target"); });
    h += "</tbody></table>";
    if (y.unmatched.length) h += '<p class="muted" style="font-size:12px">Other sources: ' + esc(y.unmatched.join(" · ")) + "</p>";
    return h + '<p class="muted" style="font-size:12px">Native = prebuilt connector on this stack; custom = wrap the vendor API, ideally as an MCP tool behind the gateway. <a href="systems.html">All systems</a></p></div>';
  }
  function bindPid() {
    body.querySelectorAll("a[data-pid]").forEach(function (a) { a.onclick = function (ev) { ev.preventDefault(); openPanel(ui.productHtml(CAS.products[a.dataset.pid], { noUcs: false })); }; });
  }
  function tilePanel(t) {
    var d = domain(), ucs = t.ucs.map(ucById).filter(Boolean);
    var ucList = '<div class="sec"><h3>Use cases on this board (' + ucs.length + ")</h3><p style=\"font-size:12.5px\">" + ucs.map(function (u) {
      return '<a href="#" data-uc="' + u.id + '">' + esc(u.title) + "</a>"; }).join(" · ") + "</p></div>";
    if (t.more) {
      openPanel("<h2>" + esc(t.label) + "</h2><ul>" + t.more.map(function (m) { return "<li>" + esc(m.label) + "</li>"; }).join("") + "</ul>" + ucList);
    } else if (t.sys) {
      openPanel("<h2>" + esc(t.text) + '</h2><p class="muted">Upstream source on the ' + esc(d.name) + " board. How each candidate system connects on the six stacks:</p>" +
        t.sys.map(function (id) { return ui.systemHtml(id, { title: true }); }).join("") + ucList);
      panel.style.width = "620px";
    } else if (!t.pid) {
      openPanel("<h2>" + esc(t.label) + "</h2><p class=\"muted\">" + (t.group === "src" ? "Source system or data feed" : "Users and outcomes") + " on the " + esc(d.name) + " board.</p>" + ucList);
    } else {
      // equivalents on the other stacks for the same capabilities
      var caps = t.caps.filter(function (c) { return CAS.caps[c]; });
      var eq = caps.length ? '<div class="sec"><h3>Equivalent on other stacks</h3><table><thead><tr><th>Capability</th>' + CAS.stackOrder.map(function (x) { return "<th>" + esc(CAS.stacks[x].short) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        caps.map(function (c) { return "<tr><td>" + esc(CAS.caps[c].name) + "</td>" + CAS.stackOrder.map(function (x) {
          return '<td style="font-size:12px">' + CAS.stacks[x].map[c].map(function (pid) { return '<a href="#" data-pid="' + pid + '">' + esc(CAS.products[pid].name) + "</a>"; }).join("<br>") + "</td>"; }).join("") + "</tr>"; }).join("") +
        "</tbody></table></div>" : "";
      openPanel(ui.productHtml(CAS.products[t.pid], { noUcs: true, extra: eq }) + ucList);
      panel.style.width = caps.length ? "620px" : "";
    }
    body.querySelectorAll("a[data-uc]").forEach(function (a) { a.onclick = function (ev) { ev.preventDefault(); selectUc(a.dataset.uc); }; });
    bindPid();
  }
  function selectUc(id) { state.uc = state.uc === id ? "" : id; panel.style.width = ""; sync(); }

  // ---------- events ----------
  var stage = document.getElementById("stage");
  function activate(g) {
    if (!g) return;
    if (g.dataset.kind === "uc") selectUc(g.dataset.uc);
    else if (g.dataset.kind === "tile") { var t = geom.tiles.filter(function (x) { return x.id === g.dataset.id; })[0]; panel.style.width = ""; tilePanel(t.t); }
  }
  stage.addEventListener("click", function (e) { activate(e.target.closest("g[role=button]")); });
  stage.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(e.target.closest("g[role=button]")); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closePanel(); hideMenus(); } });

  var selD = document.getElementById("sel-domain"), selU = document.getElementById("sel-uc");
  ["Industry", "Function"].forEach(function (k) {
    var og = document.createElement("optgroup"); og.label = k === "Industry" ? "Industries" : "Business functions";
    CAS.domains.filter(function (d) { return d.kind === k; }).forEach(function (d) { var o = document.createElement("option"); o.value = d.slug; o.textContent = d.name; og.appendChild(o); });
    selD.appendChild(og);
  });
  selD.onchange = function () { state.domain = selD.value; state.uc = ""; sync(); };
  selU.onchange = function () { state.uc = selU.value; sync(); };
  var fwSel0 = document.getElementById("sel-fw");
  fwSel0.innerHTML = '<option value="">Cloud-native SDK (default)</option>' + ["native", "oss"].map(function (ty) {
    return '<optgroup label="' + esc(CAS.fwTypes[ty]) + '">' + CAS.fwChoices.filter(function (id) { return CAS.frameworks[id].type === ty; }).map(function (id) {
      return '<option value="' + id + '">' + esc(CAS.products[id].name) + "</option>"; }).join("") + "</optgroup>"; }).join("");
  fwSel0.onchange = function () { state.fw = fwSel0.value; sync(); };
  function fillUc() {
    selU.innerHTML = '<option value="">All use cases</option>' + domain().ucs.map(function (u) { return '<option value="' + u.id + '">' + esc(u.title) + "</option>"; }).join("");
    selU.value = state.uc;
  }
  function segs() {
    ui.seg(document.getElementById("seg-cloud"), state.cloud, function (v) { state.cloud = v; sync(); });
    ui.seg(document.getElementById("seg-mode"), state.mode, function (v) { state.mode = v; sync(); });
    document.querySelectorAll("#options .seg").forEach(function (el) { ui.seg(el, state[el.dataset.key], function (v) { state[el.dataset.key] = v; sync(); }); });
    var fwSel = document.getElementById("sel-fw");
    fwSel.value = state.fw; fwSel.disabled = state.mode === "low";
    fwSel.title = state.mode === "low" ? "Low-code stacks use their builder's own orchestration" : "Replace the cloud's native agent SDK (the managed runtime stays)";
  }
  function hideMenus() { ["options", "exports"].forEach(function (id) { document.getElementById(id).hidden = true; }); }
  function toggleMenu(btn, id) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation(); var m = document.getElementById(id), was = m.hidden; hideMenus(); m.hidden = !was;
      m.style.top = (btn.getBoundingClientRect().bottom + 6) + "px"; btn.setAttribute("aria-expanded", String(!m.hidden)); });
  }
  toggleMenu(document.getElementById("btn-options"), "options");
  toggleMenu(document.getElementById("btn-export"), "exports");
  document.addEventListener("click", function (e) { if (!e.target.closest(".menu")) hideMenus(); });
  document.getElementById("btn-share").onclick = function () { ui.copy(location.href, "Link copied"); };
  document.addEventListener("cas-theme", render);

  // ---------- exports ----------
  function fileBase() { return "cloudai-" + state.domain + "-" + sid() + (state.uc ? "-" + state.uc : ""); }
  document.getElementById("exports").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-export]"); if (!b) return; hideMenus();
    var kind = b.dataset.export;
    if (kind === "svg") ui.download(fileBase() + ".svg", lastSvg, "image/svg+xml");
    else if (kind === "png") {
      var img = new Image(), c = document.createElement("canvas");
      c.width = geom.W * 2; c.height = geom.H * 2;
      img.onload = function () { var ctx = c.getContext("2d"); ctx.scale(2, 2); ctx.drawImage(img, 0, 0);
        c.toBlob(function (blob) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileBase() + ".png"; a.click(); }); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(lastSvg);
    } else if (kind === "json") ui.download(fileBase() + ".json", JSON.stringify(jsonExport(), null, 2), "application/json");
    else if (kind === "drawio") ui.download(fileBase() + ".drawio", drawio(), "application/xml");
    else if (kind === "archify") {
      if (!state.uc) { ui.toast("Select a use case first"); return; }
      if (!CAS.archify.supported(sid())) { ui.toast("Enterprise diagrams: not available for this stack"); return; }
      ui.download(state.uc + "." + sid() + ".spec.json", CAS.archify.json(domain(), ucById(state.uc), sid(), opts()), "application/json");
    }
    else if (kind === "md") {
      if (!state.uc) { ui.toast("Select a use case first"); return; }
      ui.download(fileBase() + ".md", E.brief(domain(), ucById(state.uc), sid(), opts()), "text/markdown");
    } else if (kind === "print") window.print();
  });
  function jsonExport() {
    var d = domain(), S = sid();
    return { generator: "CloudAI Stack Selector", domain: d.name, stack: CAS.stacks[S].name, view: state,
      lanes: Object.keys(lastModel.lanes).map(function (k) { return { lane: lastModel.lanes[k].lane.name, tiles: lastModel.lanes[k].tiles.map(function (t) {
        return { label: t.label, product: t.pid || null, systems: t.sys || null, capabilities: t.caps, useCases: t.ucs }; }) }; }),
      useCases: d.ucs.map(function (u) { var e = E.estimate(u, S, opts()); return { id: u.id, title: u.title, autonomy: CAS.autonomy[u.aut],
        phases: e.phases.map(function (p) { return { phase: p.name, weeks: p.weeks, personDays: p.days, cost: Math.round(p.cost) }; }),
        runPerMonth: Math.round(e.run.total), fit: e.fit.score, framework: e.fw ? e.fw.id : null,
        upstream: e.sys.up.map(function (sl) { return { source: sl.text, systems: sl.ids }; }), downstream: e.sys.down }; }) };
  }
  function drawio() {
    var cells = [], n = 2;
    function x(s) { return esc(s).replace(/\n/g, "&#xa;"); }
    geom.tiles.forEach(function (g) {
      var t = g.t, label = t.label + (t.sub ? "\n" + t.sub : "");
      cells.push('<mxCell id="c' + (n++) + '" value="' + x(label) + '" style="rounded=1;whiteSpace=wrap;html=0;fontSize=11;strokeColor=' + (t.color || "#64748b") + ';strokeWidth=2;fillColor=#ffffff;opacity=' + (g.active ? 100 : 30) + ';" vertex="1" parent="1"><mxGeometry x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" as="geometry"/></mxCell>');
    });
    return '<mxfile host="CloudAI Stack Selector"><diagram name="' + x(domain().name) + '"><mxGraphModel dx="1200" dy="800" grid="1" gridSize="10"><root><mxCell id="0"/><mxCell id="1" parent="0"/>' + cells.join("") + "</root></mxGraphModel></diagram></mxfile>";
  }

  // ---------- sync ----------
  function sync() {
    writeState(); selD.value = state.domain; fillUc(); segs(); render();
    if (state.uc && ucById(state.uc)) ucPanel(ucById(state.uc)); else if (!panel.hidden && body.querySelector("#btn-brief")) closePanel();
  }
  function placePanel() {
    var top = 0; document.querySelectorAll(".bar").forEach(function (b) { top = Math.max(top, b.getBoundingClientRect().bottom); });
    panel.style.top = top + "px"; if (state.dock === "docked") panel.style.height = "calc(100vh - " + top + "px)";
  }
  window.addEventListener("resize", placePanel);
  sync(); placePanel();
})();
