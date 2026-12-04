/* Shared UI helpers: header/nav, theme, URL state, toast, download, product dialog. */
(function () {
  var CAS = window.CAS;
  var THEME_KEY = "cas-theme";

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function theme(t) {
    if (t) { localStorage.setItem(THEME_KEY, t); }
    t = t || new URLSearchParams(location.search).get("theme") || localStorage.getItem(THEME_KEY) ||
        (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", t);
    return t;
  }
  theme();

  var NAV = [["index.html", "Domains"], ["board.html", "Board"], ["estimate.html", "Estimator"], ["catalog.html", "Catalog"], ["systems.html", "Systems"], ["frameworks.html", "Frameworks"], ["compare.html", "Compare"]];
  function header(active, extra) {
    var h = document.getElementById("top");
    h.className = "bar";
    h.innerHTML = '<a class="brand" href="index.html" title="CloudAI Stack Selector home">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l8 4.5-8 4.5-8-4.5z"/><path d="M4 12l8 4.5 8-4.5"/><path d="M4 16.5l8 4.5 8-4.5"/></g></svg>' +
      "<span>CloudAI Stack Selector</span></a>" +
      '<nav class="nav" aria-label="Primary">' + NAV.map(function (n) {
        return '<a href="' + n[0] + '"' + (n[0] === active ? ' class="on" aria-current="page"' : "") + ">" + n[1] + "</a>";
      }).join("") + "</nav>" + (extra || "") +
      '<div class="spacer"></div><button class="btn" id="btn-theme" title="Toggle light / dark" aria-label="Toggle light or dark theme">Light / Dark</button>';
    $("#btn-theme").addEventListener("click", function () {
      var t = theme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
      document.dispatchEvent(new CustomEvent("cas-theme", { detail: t }));
    });
  }
  function params() { return new URLSearchParams(location.search); }
  function setParams(obj, defaults) {
    var q = new URLSearchParams();
    Object.keys(obj).forEach(function (k) { var v = obj[k]; if (v !== "" && v != null && (!defaults || defaults[k] !== v)) q.set(k, v); });
    history.replaceState(null, "", "?" + q.toString());
  }
  var toastT;
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2200);
  }
  function download(name, text, mime) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: mime || "text/plain" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function copy(text, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast(msg || "Copied"); },
      function () { download("brief.md", text, "text/markdown"); toast("Clipboard blocked: downloaded instead"); });
  }
  function seg(el, value, fn) {
    el.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === value); });
    el.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      el.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      fn(b.dataset.v);
    };
  }
  function vendorPill(p) {
    var pf = CAS.platforms[p.pf];
    return '<span class="pill vendor" style="background:' + pf.color + '">' + esc(pf.name) + "</span>";
  }
  function aiPill(p) { return '<span class="pill ' + p.ai.toLowerCase() + '">' + CAS.aiTypes[p.ai] + "</span>"; }
  function codePills(p) { return p.code.split("").filter(Boolean).map(function (c) { return '<span class="pill">' + CAS.codeLevels[c] + "</span>"; }).join(""); }

  /* Product detail HTML (used by board panel and catalog dialog). */
  function productHtml(p, opts) {
    opts = opts || {};
    var use = CAS.engine.usage(p.id);
    var stacks = {};
    use.caps.forEach(function (x) { (stacks[x.sid] = stacks[x.sid] || []).push(CAS.caps[x.cap].name); });
    var h = "<h2>" + esc(p.name) + "</h2><div>" + vendorPill(p) + aiPill(p) + codePills(p) +
      (p.mcp ? '<span class="pill">' + CAS.mcpLabels[p.mcp] + "</span>" : "") + (p.status !== "GA" ? '<span class="pill">' + esc(p.status) + "</span>" : "") +
      '</div><p>' + esc(p.desc) + "</p><p><b>Category:</b> " + esc(p.cat) + "<br><b>Pricing (indicative):</b> " + esc(p.price) + "</p>" +
      '<p><a href="' + esc(p.url) + '" target="_blank" rel="noopener">Product page ↗</a></p>';
    if (p.sys) h += systemHtml(p.id);
    if (CAS.frameworks && CAS.frameworks[p.id]) h += frameworkHtml(p.id);
    if (opts.extra) h += opts.extra;
    var sk = Object.keys(stacks);
    if (sk.length) h += '<div class="sec"><h3>Role in each stack</h3><ul>' + sk.map(function (sid) {
      return "<li><b>" + esc(CAS.stacks[sid].name) + ":</b> " + esc(stacks[sid].join(", ")) + "</li>"; }).join("") + "</ul></div>";
    if (use.ucs.length && !opts.noUcs) h += '<div class="sec"><h3>Used in ' + use.ucs.length + " use cases</h3><p class=\"muted\" style=\"font-size:12.5px\">" +
      use.ucs.slice(0, 24).map(function (x) { return '<a href="board.html?domain=' + x.d.slug + "&uc=" + x.u.id + '">' + esc(x.u.title) + "</a>"; }).join(" · ") +
      (use.ucs.length > 24 ? " …" : "") + "</p></div>";
    return h;
  }
  var DIR = { up: "Upstream source", down: "Downstream target", both: "Source and write-back target" };
  /* Integration table for one enterprise system across the six stacks. */
  function systemHtml(id, opts) {
    opts = opts || {};
    var y = CAS.systems[id], h = '<div class="sec">';
    if (opts.title) h += '<h3><a href="#" data-pid="' + id + '">' + esc(y.name) + "</a></h3>";
    else h += "<h3>Integration</h3>";
    h += '<p style="font-size:12.5px"><b>' + esc(DIR[y.dir]) + "</b> · " + esc(y.cat) + " · " + esc(y.vendor) +
      "<br><b>Interfaces:</b> " + esc(y.methods) + (y.agent ? "<br><b>Vendor AI / agents:</b> " + esc(y.agent) : "") +
      "<br><b>MCP:</b> " + ["none: wrap the API behind your MCP gateway", "community or preview server", "vendor MCP server"][y.mcp] + " · <b>A2A:</b> " + (y.a2a ? "vendor agents interoperate over A2A" : "—") + "</p>";
    h += '<table><thead><tr><th>Stack</th><th>Connector</th><th>How</th></tr></thead><tbody>' + CAS.stackOrder.map(function (sid) {
      var g = CAS.engine.integ(id, sid);
      return "<tr><td>" + esc(CAS.stacks[sid].short) + "</td><td>" + (g.native ? '<span class="fit s">Native</span>' : '<span class="fit g">Custom</span>') + '</td><td style="font-size:12px">' + esc(g.how) + "</td></tr>";
    }).join("") + "</tbody></table></div>";
    return h;
  }
  function frameworkHtml(id) {
    var f = CAS.frameworks[id], yes = ["—", "via adapter", "built in"];
    var host = ["azure", "aws", "gcp"].filter(function (c) { return f.host[c]; }).map(function (c) { return "<li><b>" + { azure: "Azure", aws: "AWS", gcp: "Google Cloud" }[c] + ":</b> " + esc(f.host[c]) + "</li>"; }).join("");
    return '<div class="sec"><h3>Agent framework</h3><p style="font-size:12.5px"><b>' + esc(CAS.fwTypes[f.type]) + "</b> · " + esc(f.lang) + " · " + esc(f.licence) +
      "<br><b>Multi-agent:</b> " + esc(f.multi) + "<br><b>MCP:</b> " + yes[f.mcp] + " · <b>A2A:</b> " + yes[f.a2a] + " · <b>OpenTelemetry:</b> " + (f.otel ? "yes" : "—") +
      "<br><b>Memory:</b> " + esc(f.memory) + " · <b>Durable:</b> " + esc(f.durable) + "<br><b>Best for:</b> " + esc(f.bestFor) + "</p>" +
      (host ? '<p style="font-size:12.5px;margin-bottom:0"><b>Where it runs</b></p><ul style="font-size:12.5px">' + host + "</ul>" : "") + "</div>";
  }
  function productDialog(pid) {
    var d = document.getElementById("pdlg");
    if (!d) { d = document.createElement("dialog"); d.id = "pdlg"; document.body.appendChild(d);
      d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".close")) d.close(); }); }
    d.innerHTML = '<button class="btn close" style="float:right">Close</button>' + productHtml(CAS.products[pid]);
    d.querySelectorAll("a[data-pid]").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); productDialog(a.dataset.pid); }; });
    if (!d.open) d.showModal();
  }
  function fitClass(f) { return f.score >= 88 ? "s" : f.score >= 70 ? "g" : "x"; }

  CAS.ui = { esc: esc, $: $, theme: theme, header: header, params: params, setParams: setParams, toast: toast, download: download,
             copy: copy, seg: seg, vendorPill: vendorPill, aiPill: aiPill, codePills: codePills, productHtml: productHtml,
             productDialog: productDialog, fitClass: fitClass, systemHtml: systemHtml, frameworkHtml: frameworkHtml };
})();
