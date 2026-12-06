/* Estimator page: adjustable assumptions → phases, Gantt, run cost, six-stack comparison, BOM and exports. */
(function () {
  "use strict";
  var CAS = window.CAS, E = CAS.engine, ui = CAS.ui, esc = ui.esc, $ = ui.$;
  ui.header("estimate.html");
  var q = ui.params(), def = E.defaults();
  var first = CAS.domains[0].ucs[0].id;
  var st = {
    uc: q.get("uc") || first, stack: q.get("stack") || localStorage.getItem("cas-stack") || "azure", tier: q.get("tier") || def.tier,
    rate: +q.get("rate") || def.rate, hourly: +q.get("hourly") || def.hourly, adopt: +q.get("adopt") || def.adoption, seats: q.get("seats") || def.seats, fw: q.get("fw") || "",
    u: q.get("u"), x: q.get("x"), pg: q.get("pg"), vm: q.get("vm")
  };
  if (!E.findUc(st.uc)) st.uc = first;
  if (!CAS.stacks[st.stack]) st.stack = "azure";

  // selects
  var selUc = $("#sel-uc"), selStack = $("#sel-stack");
  selUc.innerHTML = CAS.domains.map(function (d) {
    return '<optgroup label="' + esc(d.name) + '">' + d.ucs.map(function (u) { return '<option value="' + u.id + '">' + esc(u.title) + "</option>"; }).join("") + "</optgroup>"; }).join("");
  selStack.innerHTML = CAS.stackOrder.map(function (s) { return '<option value="' + s + '">' + esc(CAS.stacks[s].name + " — " + CAS.stacks[s].tag) + "</option>"; }).join("");
  selUc.onchange = function () { st.uc = selUc.value; st.u = st.x = st.pg = st.vm = null; load(); };
  selStack.onchange = function () { st.stack = selStack.value; localStorage.setItem("cas-stack", st.stack); draw(); };
  $("#sel-seats").onchange = function () { st.seats = this.value; draw(); };
  var selFw = $("#sel-fw");
  if (CAS.fwChoices.indexOf(st.fw) < 0) st.fw = "";
  selFw.innerHTML = '<option value="">Cloud-native SDK (default)</option>' + ["native", "oss"].map(function (ty) {
    return '<optgroup label="' + esc(CAS.fwTypes[ty]) + '">' + CAS.fwChoices.filter(function (id) { return CAS.frameworks[id].type === ty; }).map(function (id) {
      return '<option value="' + id + '">' + esc(CAS.products[id].name) + "</option>"; }).join("") + "</optgroup>"; }).join("");
  selFw.onchange = function () { st.fw = selFw.value; draw(); };
  $("#btn-reset").onclick = function () { st.u = st.x = st.pg = st.vm = null; st.rate = def.rate; st.hourly = def.hourly; st.adopt = def.adoption; load(); };

  var fmt = { u: num, x: num, pg: num, vm: num, rate: function (v) { return "$" + v; }, hourly: function (v) { return "$" + v; }, adopt: function (v) { return Math.round(v * 100) + "%"; } };
  function num(v) { return (+v).toLocaleString(); }
  ["u", "x", "pg", "vm", "rate", "hourly", "adopt"].forEach(function (k) {
    var el = $("#in-" + k);
    el.addEventListener("input", function () { st[k] = +el.value; $("#v-" + k).textContent = fmt[k](el.value); draw(); });
  });
  function load() {
    var u = E.findUc(st.uc).u;
    ["u", "x", "pg", "vm"].forEach(function (k) { if (st[k] == null || st[k] === "") st[k] = u.vol[k]; st[k] = +st[k];
      var el = $("#in-" + k); if (+el.max < st[k]) el.max = st[k] * 2; });
    ["u", "x", "pg", "vm", "rate", "hourly", "adopt"].forEach(function (k) { $("#in-" + k).value = st[k]; $("#v-" + k).textContent = fmt[k](st[k]); });
    selUc.value = st.uc; $("#sel-seats").value = st.seats;
    draw();
  }
  function opts() { return { rate: st.rate, hourly: st.hourly, adoption: st.adopt, tier: st.tier, seats: st.seats, fw: st.fw, vol: { u: st.u, x: st.x, pg: st.pg, vm: st.vm } }; }

  function gantt(e) {
    var W = 860, rowH = 30, L = 150, total = e.totalWeeks, scale = (W - L - 20) / Math.max(total, 1), s = "", x = L;
    var colors = ["#0f9d8a", "#2f6fed", "#7c3aed"], dark = document.documentElement.getAttribute("data-theme") === "dark", ink = dark ? "#e5ecf4" : "#142033", line = dark ? "#263446" : "#dbe2ec";
    for (var w = 0; w <= total; w += total > 30 ? 4 : 2) {
      s += '<line x1="' + (L + w * scale) + '" y1="18" x2="' + (L + w * scale) + '" y2="' + (20 + rowH * 3) + '" stroke="' + line + '"/><text x="' + (L + w * scale) + '" y="12" font-size="10" text-anchor="middle" fill="' + ink + '">w' + w + "</text>";
    }
    e.phases.forEach(function (p, i) {
      var y = 22 + i * rowH, w = p.weeks * scale;
      s += '<text x="0" y="' + (y + 16) + '" font-size="12" font-weight="600" fill="' + ink + '">' + esc(p.name) + "</text>";
      s += '<rect x="' + x + '" y="' + y + '" width="' + Math.max(w, 2) + '" height="22" rx="5" fill="' + colors[i] + '"/>';
      s += '<text x="' + (x + 6) + '" y="' + (y + 15) + '" font-size="11" font-weight="700" fill="#fff">' + p.weeks + " wk · team " + p.team + "</text>";
      x += w;
    });
    return '<svg viewBox="0 0 ' + W + " " + (30 + rowH * 3) + '" width="100%" role="img" aria-label="Delivery timeline" font-family="Segoe UI, system-ui, Arial, sans-serif">' + s + "</svg>";
  }

  function draw() {
    var f = E.findUc(st.uc), d = f.d, u = f.u, o = opts(), e = E.estimate(u, st.stack, o), S = CAS.stacks[st.stack];
    selStack.value = st.stack; selFw.value = st.fw; selFw.disabled = S.mode === "low";
    ui.seg($("#seg-tier"), st.tier, function (v) { st.tier = v; draw(); });
    ui.setParams({ uc: st.uc, stack: st.stack, tier: st.tier, rate: st.rate, hourly: st.hourly, adopt: st.adopt, seats: st.seats, fw: st.fw,
                   u: st.u !== u.vol.u ? st.u : "", x: st.x !== u.vol.x ? st.x : "", pg: st.pg !== u.vol.pg ? st.pg : "", vm: st.vm !== u.vol.vm ? st.vm : "" },
                 { tier: def.tier, rate: def.rate, hourly: def.hourly, adopt: def.adoption, seats: def.seats, fw: "" });
    document.title = u.title + " · estimate · CloudAI Stack Selector";
    $("#title").textContent = u.title;
    $("#sub").innerHTML = esc(d.name) + " · " + esc(S.name) + " (" + esc(S.tag) + ") · " + esc(CAS.autonomy[u.aut]) + " · " + esc(E.patterns(u).join(", ")) +
      ' · <span class="fit ' + ui.fitClass(e.fit) + '">' + e.fit.label + " " + e.fit.score + "/100</span>";
    $("#kpis").innerHTML = [[e.phases[0].weeks + " wk", "PoC · " + E.money(e.phases[0].cost)], [e.totalWeeks + " wk", "PoC → production"], [E.money(e.buildCost), "total build cost"],
      [E.money(e.run.total) + "/mo", "run cost (" + E.money(e.run.low) + "–" + E.money(e.run.high) + ")"], [E.money(e.roi.benefit) + "/mo", "modelled benefit"],
      [e.roi.payback ? e.roi.payback.toFixed(1) + " mo" : "n/a", "payback after go-live"]]
      .map(function (k) { return "<div><b>" + k[0] + "</b><span>" + k[1] + "</span></div>"; }).join("");
    $("#gantt").innerHTML = gantt(e);
    $("#phases").innerHTML = '<table style="margin-top:10px"><thead><tr><th>Phase</th><th>Scope</th><th class="num">Person-days</th><th class="num">Team</th><th class="num">Weeks</th><th class="num">Cost</th></tr></thead><tbody>' +
      e.phases.map(function (p) { return "<tr><td><b>" + esc(p.name) + '</b></td><td style="font-size:12.5px">' + esc(p.desc) + '</td><td class="num">' + p.days + '</td><td class="num">' + p.team + '</td><td class="num">' + p.weeks + '</td><td class="num">' + E.money(p.cost) + "</td></tr>"; }).join("") +
      '<tr><td><b>Total</b></td><td></td><td class="num"><b>' + e.phases.reduce(function (a, p) { return a + p.days; }, 0) + '</b></td><td></td><td class="num"><b>' + e.totalWeeks + '</b></td><td class="num"><b>' + E.money(e.buildCost) + "</b></td></tr></tbody></table>" +
      (e.fit.gaps.length ? '<p class="muted" style="font-size:12.5px">Weaker-fit capabilities on this stack (more effort): ' + e.fit.gaps.map(function (g) { return g.cap === "external" ? "customer-facing channel" : esc(CAS.caps[g.cap].name); }).join(", ") + "</p>" : "");
    var max = Math.max.apply(null, e.run.items.map(function (i) { return i.monthly; }).concat([1]));
    $("#run").innerHTML = "<table><thead><tr><th>Item</th><th></th><th class=\"num\">Monthly</th><th>Note</th></tr></thead><tbody>" + e.run.items.map(function (i) {
      return "<tr><td>" + esc(i.label) + (i.lic ? ' <span class="pill">licence</span>' : "") + '</td><td style="width:22%"><i style="display:block;height:8px;border-radius:4px;background:var(--accent);width:' + (100 * i.monthly / max) + '%"></i></td><td class="num">' + E.money(i.monthly) + '</td><td style="font-size:12px" class="muted">' + esc(i.note) + "</td></tr>"; }).join("") +
      '<tr><td><b>Total</b></td><td></td><td class="num"><b>' + E.money(e.run.total) + "</b></td><td class=\"muted\" style=\"font-size:12px\">Annual ≈ " + E.money(e.run.total * 12) + (e.run.lic ? "; of which licences " + E.money(e.run.lic) + "/mo" : "") + "</td></tr></tbody></table>";
    // comparison
    var all = CAS.stackOrder.map(function (s) { return { s: s, e: E.estimate(u, s, o) }; });
    var mb = Math.max.apply(null, all.map(function (a) { return a.e.buildCost; })), mr = Math.max.apply(null, all.map(function (a) { return a.e.run.total; }));
    $("#cmp").innerHTML = '<table><thead><tr><th>Stack</th><th class="num">PoC</th><th class="num">To prod</th><th>Build cost</th><th>Run / month</th><th class="num">Payback</th><th class="num">Fit</th></tr></thead><tbody>' +
      all.map(function (a) { return '<tr class="click' + (a.s === st.stack ? " on" : "") + '" data-s="' + a.s + '"><td><b>' + esc(CAS.stacks[a.s].short) + '</b><br><span class="muted" style="font-size:11.5px">' + esc(CAS.stacks[a.s].tag) + '</span></td><td class="num">' + a.e.phases[0].weeks + 'w</td><td class="num">' + a.e.totalWeeks + "w</td>" +
        '<td><div class="bar-row" style="grid-template-columns:1fr 60px"><i style="width:' + (100 * a.e.buildCost / mb) + '%"></i><span class="num">' + E.money(a.e.buildCost) + "</span></div></td>" +
        '<td><div class="bar-row" style="grid-template-columns:1fr 60px"><i style="background:#7c3aed;width:' + (100 * a.e.run.total / mr) + '%"></i><span class="num">' + E.money(a.e.run.total) + "</span></div></td>" +
        '<td class="num">' + (a.e.roi.payback ? a.e.roi.payback.toFixed(1) + " mo" : "n/a") + '</td><td class="num fit ' + ui.fitClass(a.e.fit) + '">' + a.e.fit.score + "</td></tr>"; }).join("") + "</tbody></table>";
    document.querySelectorAll("#cmp tr[data-s]").forEach(function (tr) { tr.onclick = function () { st.stack = tr.dataset.s; draw(); }; });
    // BOM
    var b = E.bom(u, st.stack, o);
    $("#bom").innerHTML = "<table><thead><tr><th>Layer</th><th>Products</th></tr></thead><tbody>" + b.order.map(function (k) {
      var l = CAS.lanes.concat(CAS.bands).filter(function (x) { return x.key === k; })[0];
      return "<tr><td><b>" + esc(l.name.split(":")[0]) + "</b></td><td>" + b.lanes[k].list.map(function (t) {
        return '<a href="#" data-pid="' + t.p.id + '">' + esc(t.p.name) + '</a> <span class="muted" style="font-size:11.5px">(' + esc(t.caps.map(function (c) { return c === "industry" ? "industry add-on" : c === "writeback" ? "write-back target" : CAS.caps[c].name; }).join(", ")) + ")</span>"; }).join("<br>") + "</td></tr>"; }).join("") + "</tbody></table>" +
      (b.fw ? '<p style="font-size:12.5px"><b>Agent framework:</b> ' + esc(CAS.products[b.fw.id].name) + " replaces the native SDK; agent-lane effort ×" + b.fw.ef.toFixed(2) + ".</p>" : "") +
      '<p style="font-size:12.5px"><b>Quickstarts:</b> ' + S.start.map(function (x) { return '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + "</a>"; }).join(" · ") + "</p>";
    $("#integ").innerHTML = integTable(e.sys, st.stack, e.phases);
    document.querySelectorAll("#bom a[data-pid], #integ a[data-pid]").forEach(function (a) { a.onclick = function (ev) { ev.preventDefault(); ui.productDialog(a.dataset.pid); }; });
    ui.archifySection($("#arch"), d, u, st.stack, o);
    $("#btn-board").href = "board.html?domain=" + d.slug + "&uc=" + u.id + "&cloud=" + S.cloud + (S.mode === "low" ? "&mode=low" : "");
    $("#btn-md").onclick = function () { ui.copy(E.brief(d, u, st.stack, o), "Brief copied as Markdown"); };
    $("#btn-csv").onclick = function () {
      var rows = [["section", "item", "weeks", "person_days", "team", "cost_usd", "monthly_usd", "note"]];
      e.phases.forEach(function (p) { rows.push(["phase", p.name, p.weeks, p.days, p.team, Math.round(p.cost), "", ""]); });
      e.run.items.forEach(function (i) { rows.push(["run", i.label, "", "", "", "", Math.round(i.monthly), i.note]); });
      all.forEach(function (a) { rows.push(["compare", CAS.stacks[a.s].name, a.e.totalWeeks, "", "", Math.round(a.e.buildCost), Math.round(a.e.run.total), "fit " + a.e.fit.score]); });
      ui.download(u.id + "-" + st.stack + ".csv", rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n"), "text/csv");
    };
  }
  function integTable(y, sid, phases) {
    var rows = [], upIds = y.up.map(function (sl) { return sl.ids[0]; });
    y.up.forEach(function (sl) { rows.push([sl.ids[0], "Source: " + sl.text.split(" (")[0] + (y.down.indexOf(sl.ids[0]) >= 0 ? " + write-back" : ""), sl.ids.slice(1)]); });
    y.down.forEach(function (id) { if (upIds.indexOf(id) < 0) rows.push([id, "Write-back", []]); });
    if (!rows.length) return '<p class="muted">No named enterprise systems for this use case.' + (y.unmatched.length ? " Sources: " + esc(y.unmatched.join(" · ")) : "") + "</p>";
    return "<table><thead><tr><th>System</th><th>Role</th><th>Connector on " + esc(CAS.stacks[sid].short) + '</th><th class="num">MCP</th><th class="num">A2A</th></tr></thead><tbody>' + rows.map(function (r) {
      var g = E.integ(r[0], sid);
      return '<tr><td><a href="#" data-pid="' + r[0] + '">' + esc(CAS.systems[r[0]].name) + "</a>" + (r[2].length ? '<br><span class="muted" style="font-size:11.5px">or ' + esc(r[2].map(function (x) { return CAS.systems[x].name.split(" (")[0]; }).join(", ")) + "</span>" : "") +
        "</td><td>" + esc(r[1]) + '</td><td style="font-size:12px">' + (g.native ? "<b>Native</b> · " : "<b>Custom</b> · ") + esc(g.how) + '</td><td class="num">' + ["—", "○", "●"][g.mcp] + '</td><td class="num">' + (g.a2a ? "●" : "—") + "</td></tr>"; }).join("") +
      "</tbody></table>" + '<p class="muted" style="font-size:12.5px">Integration effort included above: ' + phases.map(function (p) { return p.name + " ≈" + Math.round(p.sysDays) + "d"; }).join(" · ") +
      ". Per system per phase: native connector 0.5 / 2 / 4 days, custom API 1.5 / 5 / 10 days; ×0.8 with a vendor MCP server, ×1.3 for write-back." +
      (y.unmatched.length ? "<br>Other sources: " + esc(y.unmatched.join(" · ")) : "") + "</p>";
  }
  $("#btn-print").onclick = function () { window.print(); };
  $("#btn-link").onclick = function () { ui.copy(location.href, "Link copied"); };
  document.addEventListener("cas-theme", draw);
  load();
})();
