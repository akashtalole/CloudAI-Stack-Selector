/* Estimation engine: bill of materials, effort/timeline per phase, monthly run cost, fit and ROI.
 * Pure functions over window.CAS data so the same numbers appear on the board, the estimator and in exports.
 * All figures are indicative planning estimates, not quotes. */
(function () {
  var CAS = window.CAS;

  function defaults() { return { rate: 850, hourly: 55, adoption: 0.6, tier: "std", seats: "required", vol: null, fw: "" }; }
  function has(uc, c) { return uc.caps.indexOf(c) >= 0; }
  function fitOf(s, c) { return s.fit && s.fit[c] != null ? s.fit[c] : 3; }

  /* ---- Enterprise systems: upstream sources and downstream write-back targets ---- */
  var CONN = { azure: "A", mslc: "P", aws: "W", awslc: "W", gcp: "G", gcplc: "G" };
  var NOTE = { azure: "azure", mslc: "mslc", aws: "aws", awslc: "aws", gcp: "gcp", gcplc: "gcp" };
  var NATIVE_HOW = { A: "Prebuilt connector (Logic Apps / Data Factory / Fabric)", P: "Power Platform connector (often premium)",
                     W: "Prebuilt connector (AppFlow / Glue / Quick Suite)", G: "Integration Connectors / BigQuery data transfer" };
  var CUSTOM_HOW = { azure: "Custom API in API Management, exposed to agents as MCP", mslc: "Custom connector over the vendor API",
                     aws: "Vendor API behind AgentCore Gateway as MCP tools", awslc: "Custom action over the vendor API",
                     gcp: "Vendor API through Apigee (API → MCP) or a custom Integration Connector", gcplc: "Custom Integration Connector / Apigee API" };
  /* How one system connects on one stack. */
  function integ(sysId, sid) {
    var y = CAS.systems[sysId], native = y.conn.indexOf(CONN[sid]) >= 0;
    var how = y.notes[NOTE[sid]] || (native ? NATIVE_HOW[CONN[sid]] : CUSTOM_HOW[sid]);
    if (y.mcp === 2 && !y.notes[NOTE[sid]]) how += "; vendor MCP server available";
    return { native: native, how: how, mcp: y.mcp, a2a: y.a2a };
  }
  function writes(uc) { return ["ch.sor", "ag.flow", "ag.tools", "ag.cu", "ag.prebuilt"].some(function (c) { return has(uc, c); }); }
  var WRITE_CATS = ["CRM", "ERP", "ITSM / ESM", "Customer service", "Core insurance", "EHR", "PLM", "HCM", "Loan origination", "EAM / CMMS"];
  /* Source texts resolved to systems (a slot can list alternatives, e.g. SAP / Oracle / D365), plus write-back targets. */
  function systems(uc) {
    if (uc._sys) return uc._sys;
    var up = [], unmatched = [], down = (CAS.downstream && CAS.downstream[uc.id] || []).slice();
    uc.sources.forEach(function (t) {
      var ids = Object.keys(CAS.systems).filter(function (k) { return CAS.systems[k].dir !== "down" && CAS.systems[k].re.test(t); });
      if (ids.length) up.push({ text: t, ids: ids }); else unmatched.push(t);
    });
    if (!down.length && writes(uc)) up.forEach(function (sl) {
      var y = CAS.systems[sl.ids[0]];
      if (y.dir === "both" && WRITE_CATS.indexOf(y.cat) >= 0 && down.indexOf(y.id) < 0) down.push(y.id);
    });
    return (uc._sys = { up: up, down: down, unmatched: unmatched });
  }
  /* Integration person-days per phase for the systems a use case touches (primary system per slot). */
  function sysEffort(uc, sid) {
    var y = systems(uc), seen = {}, days = [0, 0, 0];
    function addSys(id, wb) {
      if (seen[id]) { if (wb && !seen[id].wb) seen[id].wb = true; return; }
      seen[id] = { wb: wb };
    }
    y.up.forEach(function (sl) { addSys(sl.ids[0], false); });
    var cats = {}; // write-back targets in the same category are alternatives (e.g. Teamcenter or Windchill): count one
    y.down.forEach(function (id) {
      var c = CAS.systems[id].cat;
      if (seen[id]) { seen[id].wb = true; cats[c] = 1; }
      else if (!cats[c]) { cats[c] = 1; addSys(id, true); }
    });
    Object.keys(seen).forEach(function (id) {
      var g = integ(id, sid), base = g.native ? [0.5, 2, 4] : [1.5, 5, 10];
      var f = (g.mcp === 2 ? 0.8 : 1) * (seen[id].wb ? 1.3 : 1);
      base.forEach(function (d, k) { days[k] += d * f; });
    });
    return { days: days, n: Object.keys(seen).length };
  }

  /* Agent framework swap: on pro-code stacks a chosen framework replaces the cloud's native SDK (the managed runtime stays). */
  var NATIVE_SDK = ["maf", "strands", "adk"];
  function fwFor(sid, o) {
    var s = CAS.stacks[sid];
    if (!o || !o.fw || s.mode !== "pro" || !CAS.frameworks || !CAS.frameworks[o.fw] || (CAS.fwChoices || []).indexOf(o.fw) < 0) return null;
    var f = CAS.frameworks[o.fw];
    return { id: o.fw, f: f, ef: f.ef * (f.home && f.home !== s.cloud ? 1.1 : 1) };
  }

  /* Products used by one use case on one stack, grouped by lane. Bands (gov/dev) are always included. */
  function bom(uc, sid, o) {
    var s = CAS.stacks[sid], lanes = {}, order = [], fw = fwFor(sid, o);
    function put(lane, pid, cap) {
      if (!CAS.products[pid]) return;
      var L = lanes[lane] || (lanes[lane] = { list: [], map: {} });
      var t = L.map[pid];
      if (!t) { t = L.map[pid] = { p: CAS.products[pid], caps: [] }; L.list.push(t); }
      if (cap && t.caps.indexOf(cap) < 0) t.caps.push(cap);
    }
    uc.caps.concat(CAS.bandCaps).forEach(function (c) {
      if (c === "dev.mod" && !has(uc, "ag.code")) return;
      (s.map[c] || []).forEach(function (pid) {
        if (fw && NATIVE_SDK.indexOf(pid) >= 0 && (c === "ag.rt" || c === "ag.multi")) pid = fw.id;
        put(CAS.caps[c].lane, pid, c);
      });
    });
    Object.keys(uc.xp || {}).forEach(function (lane) {
      ((uc.xp[lane] || {})[s.cloud] || []).forEach(function (pid) { put(lane, pid, "industry"); });
    });
    var y = systems(uc);
    y.down.forEach(function (id) { put("dn", id, "writeback"); });
    CAS.lanes.concat(CAS.bands).forEach(function (l) { if (lanes[l.key]) order.push(l.key); });
    return { lanes: lanes, order: order, sys: y, fw: fw };
  }

  function fit(uc, sid) {
    var s = CAS.stacks[sid], sum = 0, gaps = [];
    uc.caps.forEach(function (c) { var f = fitOf(s, c); sum += f; if (f < 3) gaps.push({ cap: c, fit: f }); });
    var avg = uc.caps.length ? sum / uc.caps.length : 3;
    if (uc.ext && s.mode === "low" && s.cloud !== "azure") { avg -= 0.25; gaps.push({ cap: "external", fit: 2 }); }
    var score = Math.max(0, Math.round((avg - 1) / 2 * 100));
    return { score: score, label: score >= 88 ? "Strong fit" : score >= 70 ? "Good fit" : "Stretch", gaps: gaps };
  }

  var PHASES = [
    { key: "poc", name: "PoC", desc: "Prove value on sample data, one channel, mocked or read-only integrations." },
    { key: "mvp", name: "Pilot / MVP", desc: "Real data and integrations, evaluation set, security review, limited users." },
    { key: "prod", name: "Enterprise production", desc: "Hardening: RBAC, CI/CD & ALM, LLMOps/evals, observability, DR, compliance, scale, change management." }
  ];

  function effort(uc, sid, o) {
    var s = CAS.stacks[sid], low = s.mode === "low", fw = fwFor(sid, o), se = sysEffort(uc, sid);
    var base = [3, 12, 35], lcBase = [0.7, 0.85, 0.9], scope = [0.55, 1, 1], minW = [1, 3, 4];
    var aut = [1, 1, 1.1, 1.25][uc.aut] || 1;
    return PHASES.map(function (ph, k) {
      var sum = 0;
      uc.caps.forEach(function (c) {
        var cap = CAS.caps[c]; if (!cap.e) return;
        sum += cap.e[k] * (low ? cap.lc : 1) * (1 + 0.25 * (3 - fitOf(s, c))) * (fw && cap.lane === "ag" ? fw.ef : 1);
      });
      sum += se.days[k] * (low ? 0.8 : 1);
      var integ = 1 + 0.08 * (uc.cx.i - 1), data = 1 + 0.12 * (uc.cx.d - 1);
      if (k === 0) { integ = Math.sqrt(integ); data = 1 + 0.06 * (uc.cx.d - 1); }
      var reg = uc.cx.r ? [1, 1.1, 1.25][k] : 1;
      var days = (sum * scope[k] + base[k] * (low ? lcBase[k] : 1)) * integ * data * reg * (k > 0 ? aut : 1);
      days = Math.round(days);
      var team = k === 0 ? 2 : k === 1 ? (days < 60 ? 3 : days < 150 ? 4 : 5) : (days < 120 ? 4 : days < 300 ? 6 : 8);
      var weeks = Math.max(minW[k], Math.ceil(days / (team * 5 * 0.8)));
      return { key: ph.key, name: ph.name, desc: ph.desc, days: days, team: team, weeks: weeks, cost: days * o.rate, sysDays: Math.round(se.days[k] * (low ? 0.8 : 1) * 10) / 10 };
    });
  }

  function run(uc, sid, o, vol) {
    var s = CAS.stacks[sid], pr = CAS.pricing, cloud = s.cloud, low = s.mode === "low";
    var X = vol.x, U = vol.u, items = [];
    function add(label, amt, note, lic) { if (amt > 0.5 || note) items.push({ label: label, monthly: Math.max(0, amt), note: note || "", lic: !!lic }); }
    var h = function (c) { return has(uc, c); };
    var calls = 1 + (h("ag.rt") ? 2 : 0) + (h("ag.multi") ? 2 : 0) + (h("ag.tools") ? 1 : 0);
    var inTok = 3000 + (h("dat.know") ? 3000 : 0) + (h("dat.sem") ? 2000 : 0) + (h("dat.work") ? 2000 : 0), outTok = 500;
    var tier = pr.tiers[cloud], tp = tier[o.tier] || tier.std;
    var tokens = X * calls * (inTok * tp[0] + outTok * tp[1]) / 1e6;
    // seats: "required" = only seats the stack needs (Quick Suite, Gemini Enterprise); "owned" = users already licensed;
    // "m365" = also buy Microsoft 365 Copilot seats on Microsoft stacks (zero-rates most employee credit usage)
    var seatsCovered = !uc.ext && low && cloud !== "azure", buySeats = o.seats !== "owned";

    // 1. models / credits
    if (sid === "mslc") {
      var cr = 2 + (h("ag.rt") ? 5 : 0) + (h("ag.tools") ? 5 : 0) + (h("ag.multi") ? 5 : 0) + (h("dat.work") ? 10 : 0) + (h("ag.flow") ? 1 : 0);
      var c = X * cr * pr.copilotCredit, note = "≈" + cr + " credits per interaction at $0.01 (prepaid packs ≈ $0.008)";
      if (o.seats === "m365" && h("ch.m365") && !uc.ext) { c *= 0.4; note += "; employee usage by M365 Copilot-licensed users is largely zero-rated"; }
      add("Copilot Studio – Copilot Credits", c, note);
    } else if (seatsCovered) {
      add("Model tokens for custom agents/flows (" + tier.names.eco + ")", X * calls * 0.5 * (inTok * tier.eco[0] + outTok * tier.eco[1]) / 1e6, "Chat usage is covered by seats");
    } else {
      add("Model tokens – " + (tier.names[o.tier] || tier.names.std), tokens, Math.round(calls) + " model calls × ≈" + Math.round(inTok / 100) / 10 + "k input tokens per interaction");
    }
    // 2. knowledge index
    if (h("dat.know")) {
      if (sid === "azure") add("Azure AI Search (S1) + semantic ranker", 245 + Math.max(0, X - 1000) / 1000, "");
      else if (sid === "mslc") add("Knowledge (SharePoint / Dataverse / files)", 0, "Included with licences and Dataverse capacity");
      else if (cloud === "aws" && !seatsCovered) add("Vector store (OpenSearch Serverless)", 350, "S3 Vectors can cut this substantially");
      else if (cloud === "gcp" && !seatsCovered) add("Vertex AI Search / RAG Engine", 50 + X / 1000 * 4, "");
      else add("Knowledge index", 0, "Included in seat licences");
    }
    // 3–4. document processing
    var pg = vol.pg;
    if (h("ai.idpc")) add("IDP classical (OCR / forms / tables)", pg * pr.idpc[sid] / 1000, pg.toLocaleString() + " pages / month");
    if (h("ai.idpg")) add("IDP GenAI extraction", (h("ai.idpc") ? pg * 0.5 : pg) * pr.idpg[sid] / 1000, h("ai.idpc") ? "GenAI pass on ≈50% of pages" : pg.toLocaleString() + " pages / month");
    // 5–6. voice & contact centre
    if (h("ai.speech")) add("Speech AI (STT / TTS / real-time voice)", vol.vm * pr.voice[sid], vol.vm.toLocaleString() + " minutes / month");
    if (h("ch.cc")) {
      if (cloud === "azure") add("Dynamics 365 Contact Center seats + ACS telephony", U * pr.d365cc + vol.vm * pr.ccMin.acs, "Exclude if an existing contact centre is reused", true);
      else add(cloud === "aws" ? "Amazon Connect usage (voice, AI agents, Contact Lens)" : "Customer Engagement Suite usage", vol.vm * pr.ccMin[sid], "");
    }
    // 7–8. vision, ML
    if (h("ai.vision")) add("Vision / video analysis", X * 0.0015, "≈1 image per interaction");
    if (h("ai.ml")) add("Predictive ML (training + inference)", low ? (sid === "awslc" ? 200 : 150) : 450, low ? "No-code ML capacity" : "Managed endpoint + scheduled retraining");
    // 9. data platform
    var t = U < 50 ? 0 : U < 500 ? 1 : 2;
    if (h("dat.lake")) {
      if (cloud === "azure") add("Microsoft Fabric capacity (" + ["F2", "F8", "F32"][t] + ")", [263, 1051, 4205][t], "");
      else if (cloud === "aws") add("Redshift Serverless / lakehouse", [350, 1400, 4500][t], "");
      else add("BigQuery (compute + storage)", [200, 900, 3500][t], "");
    }
    // 10. semantic layer / BI
    if (h("dat.sem") || h("ch.bi")) {
      if (cloud === "azure") {
        if (h("dat.sem") && !h("dat.lake")) add("Fabric F2 for data agent", 263, "");
        if (buySeats) add("Power BI Pro seats", U * pr.pbiPro, "Included in Microsoft 365 E5", true);
      } else if (cloud === "aws" && !seatsCovered && buySeats) add("Quick Suite Professional seats (BI & data Q&A)", U * pr.quickPro, "", true);
      else if (cloud === "gcp") add(U <= 100 ? "Looker Studio Pro seats" : "Looker platform + viewers", U <= 100 ? U * 9 : 4000 + U * 5, "", true);
    }
    // 11. seat licences
    if (seatsCovered && buySeats && cloud === "aws") add("Amazon Quick Suite seats (" + (h("ag.flow") || h("ag.cu") ? "Enterprise" : "Professional") + ")", U * (h("ag.flow") || h("ag.cu") ? pr.quickEnt : pr.quickPro), "", true);
    if (seatsCovered && buySeats && cloud === "gcp") add("Gemini Enterprise seats", U * pr.geSeat, "", true);
    if (o.seats === "m365" && cloud === "azure" && h("ch.m365") && !uc.ext) add("Microsoft 365 Copilot seats (optional)", U * pr.m365CopilotSeat, "Toggle off if users are already licensed", true);
    // 12. app hosting
    if (!low && (h("ch.web") || h("ag.rt") || h("ch.api"))) add({ azure: "Azure Container Apps / App Service", aws: "ECS Fargate / Amplify hosting", gcp: "Cloud Run / Firebase hosting" }[cloud], ({ azure: 120, aws: 140, gcp: 90 }[cloud]) + U * 0.3 + X * 0.0005, "");
    if (low && h("ch.web")) {
      if (sid === "mslc") add(uc.ext ? "Power Pages capacity" : "Power Apps Premium seats", uc.ext ? 500 : U * pr.powerApps, "", !uc.ext);
      else if (sid === "awslc") add("Amplify hosting", 60, "");
      else add(uc.ext ? "Cloud Run front end" : "AppSheet seats", uc.ext ? 150 : U * 10, "Often included in Workspace editions", !uc.ext);
    }
    // 13. agent runtime
    if (h("ag.rt") && sid === "aws") add("AgentCore Runtime, Memory & Gateway", X * calls * 0.0008, "Active-CPU billing");
    if (h("ag.rt") && sid === "gcp") add("Agent Engine runtime, sessions & Memory Bank", X * calls * 0.0008, "");
    if (h("ag.rt") && sid === "azure") add("Foundry Agent Service tools (file search, code interpreter sessions)", 50 + (h("ag.code") ? X * 0.1 * 0.03 : 0), "No runtime fee");
    // 14. workflow
    if (h("ag.flow")) {
      if (sid === "azure") add("Logic Apps Standard", 180, "");
      else if (sid === "mslc") add("Power Automate Premium (makers / approvers)", Math.max(3, Math.ceil(U * 0.1)) * pr.powerAutomate, "Agent flows bill in Copilot Credits", true);
      else if (sid === "aws") add("Step Functions", 25 + X * 10 * 0.000025, "");
      else if (sid === "awslc") add(seatsCovered ? "Quick Flows / Automate" : "Bedrock Flows", seatsCovered ? 0 : X * 10 * 0.000035, seatsCovered ? "Included in Enterprise seats" : "");
      else if (sid === "gcp") add("Cloud Workflows", 20 + X * 10 * 0.00001, "");
      else add("Application Integration", 150, "");
    }
    // 15. computer use
    if (h("ag.cu")) {
      if (sid === "mslc") add("Power Automate Process (unattended bots)", Math.max(1, Math.ceil(X / 15000)) * pr.rpaBot, "", true);
      else add("Computer-use model calls & browser sessions", X * 0.02, "");
    }
    // 16. operational store
    if (h("dat.op") || h("ag.mem")) {
      if (sid === "mslc") add("Dataverse capacity add-on", X > 50000 ? 200 : 0, X > 50000 ? "" : "Within licence-accrued capacity");
      else if (low) add("Operational store", 40, "");
      else add({ azure: "Cosmos DB / Azure SQL", aws: "DynamoDB / Aurora", gcp: "AlloyDB / Firestore" }[cloud], 60 + X * 0.00005, "");
    }
    // 17. integration
    var nInt = uc.caps.filter(function (c) { return c.indexOf("int.") === 0; }).length;
    if (nInt) {
      if (sid === "mslc") add("Connectors", 0, "Premium connectors covered by Power Apps / Automate / Copilot Studio licences");
      else add("Integration & ingestion services", (low ? 80 : 100) * nInt + (h("int.stream") ? 300 : 0), "");
    }
    // 18. gateway
    if (sid === "azure") add("API Management AI gateway (" + (U > 500 || X > 100000 ? "Standard v2" : "Basic v2") + ")", U > 500 || X > 100000 ? 700 : 150, "Token limits, semantic cache, MCP exposure");
    else if (sid === "aws" || sid === "awslc") add("API Gateway + AgentCore Gateway", 20 + X * calls * 0.000005, "");
    else if (sid === "gcp") add("Apigee pay-as-you-go (AI & MCP gateway)", 365 + X * calls * 0.00002, "");
    // 19. safety
    if (cloud === "azure" && !low) add("Azure AI Content Safety / Prompt Shields", X * 2 * 0.00038, "");
    if (cloud === "aws" && !seatsCovered) add("Bedrock Guardrails", X * 0.0012, "");
    if (cloud === "gcp" && !seatsCovered) add("Model Armor", X * 0.0002, "");
    // 20. security baseline
    add("Security & networking baseline", low ? 50 : 250, low ? "Managed Environments, DLP" : "Key Vault/KMS, private endpoints, WAF, logs");

    var sub = items.reduce(function (a, i) { return a + i.monthly; }, 0);
    add("Observability & evaluations", sub * (low ? 0.03 : 0.07), "");
    var infra = items.filter(function (i) { return !i.lic; }).reduce(function (a, i) { return a + i.monthly; }, 0);
    add("Dev / test environments", infra * 0.2, "≈20% of non-licence production spend");
    var total = items.reduce(function (a, i) { return a + i.monthly; }, 0);
    var lic = items.filter(function (i) { return i.lic; }).reduce(function (a, i) { return a + i.monthly; }, 0);
    return { items: items, total: total, lic: lic, low: total * 0.6, high: total * 1.8 };
  }

  function estimate(uc, sid, o) {
    o = Object.assign(defaults(), o || {});
    var vol = Object.assign({}, uc.vol, o.vol || {});
    var phases = effort(uc, sid, o), r = run(uc, sid, o, vol), fw = fwFor(sid, o); // open-source frameworks add no licence cost
    var poc = phases[0];
    poc.cost += Math.max(100, r.total * 0.1) * poc.weeks / 4.33;
    var benefit = vol.x * uc.save / 60 * o.hourly * o.adoption;
    var invest = phases[1].cost + phases[2].cost, net = benefit - r.total;
    return { stack: sid, vol: vol, phases: phases, run: r, fit: fit(uc, sid), fw: fw, sys: systems(uc),
             totalWeeks: phases[0].weeks + phases[1].weeks + phases[2].weeks,
             buildCost: phases.reduce(function (a, p) { return a + p.cost; }, 0),
             roi: { benefit: benefit, net: net, payback: net > 0 ? invest / net : null } };
  }

  function patterns(uc) {
    return CAS.patterns.filter(function (p) { return p[1].some(function (c) { return has(uc, c); }); }).map(function (p) { return p[0]; });
  }
  function findUc(id) {
    for (var i = 0; i < CAS.domains.length; i++) for (var j = 0; j < CAS.domains[i].ucs.length; j++)
      if (CAS.domains[i].ucs[j].id === id) return { d: CAS.domains[i], u: CAS.domains[i].ucs[j] };
    return null;
  }
  /* Which stacks/capabilities and use cases reference a product. */
  function usage(pid) {
    var caps = [], ucs = [];
    CAS.stackOrder.forEach(function (sid) {
      Object.keys(CAS.stacks[sid].map).forEach(function (c) { if (CAS.stacks[sid].map[c].indexOf(pid) >= 0) caps.push({ sid: sid, cap: c }); });
    });
    CAS.domains.forEach(function (d) { d.ucs.forEach(function (u) {
      var hit = caps.some(function (x) { return u.caps.indexOf(x.cap) >= 0 || CAS.caps[x.cap].lane === "gov"; });
      Object.keys(u.xp).forEach(function (l) { Object.keys(u.xp[l]).forEach(function (cl) { if (u.xp[l][cl].indexOf(pid) >= 0) hit = true; }); });
      if (CAS.systems && CAS.systems[pid]) { var y = systems(u); hit = y.down.indexOf(pid) >= 0 || y.up.some(function (sl) { return sl.ids.indexOf(pid) >= 0; }); }
      if (hit) ucs.push({ d: d, u: u });
    }); });
    return { caps: caps, ucs: ucs };
  }

  function money(n) {
    if (n == null || !isFinite(n)) return "—";
    var a = Math.abs(n);
    if (a >= 1e6) return "$" + (n / 1e6).toFixed(a >= 1e7 ? 1 : 2) + "M";
    if (a >= 1e4) return "$" + Math.round(n / 1e3) + "k";
    if (a >= 1e3) return "$" + (n / 1e3).toFixed(1) + "k";
    return "$" + Math.round(n);
  }

  /* Markdown brief for proposals and hand-offs. */
  function brief(d, uc, sid, o) {
    var e = estimate(uc, sid, o), s = CAS.stacks[sid], b = bom(uc, sid, o), L = [];
    L.push("# " + uc.title, "", "**Domain:** " + d.name + "  ", "**Stack:** " + s.name + " (" + s.tag + ")  ",
      "**Autonomy:** " + CAS.autonomy[uc.aut] + "  ", "**Patterns:** " + patterns(uc).join(", "), "",
      "## Problem", uc.problem, "", "## Value", uc.value, "", "**KPIs:** " + uc.kpis.join("; "), "",
      "## Estimate (indicative)", "", "| Phase | Weeks | Team | Person-days | Cost |", "|---|---:|---:|---:|---:|");
    e.phases.forEach(function (p) { L.push("| " + p.name + " | " + p.weeks + " | " + p.team + " | " + p.days + " | " + money(p.cost) + " |"); });
    L.push("| **Total** | **" + e.totalWeeks + "** | | | **" + money(e.buildCost) + "** |", "",
      "**Run cost (production):** " + money(e.run.total) + " / month (range " + money(e.run.low) + "–" + money(e.run.high) + ")  ",
      "**Modelled benefit:** " + money(e.roi.benefit) + " / month · payback " + (e.roi.payback ? e.roi.payback.toFixed(1) + " months" : "n/a") + "  ",
      "**Fit:** " + e.fit.label + " (" + e.fit.score + "/100)", "", "## Bill of materials");
    b.order.forEach(function (k) {
      var lane = CAS.lanes.concat(CAS.bands).filter(function (l) { return l.key === k; })[0];
      L.push("- **" + lane.name.split(":")[0] + ":** " + b.lanes[k].list.map(function (t) { return t.p.name; }).join(", "));
    });
    if (b.fw) L.push("", "**Agent framework:** " + CAS.products[b.fw.id].name + " (" + CAS.fwTypes[b.fw.f.type] + ")");
    var y = b.sys;
    if (y.up.length || y.down.length) {
      L.push("", "## Integrations", "", "| System | Direction | Integration on " + s.short + " | MCP | A2A |", "|---|---|---|---|---|");
      var rows = {};
      y.up.forEach(function (sl) { sl.ids.forEach(function (id) { rows[id] = rows[id] || { up: 0, dn: 0 }; rows[id].up = 1; }); });
      y.down.forEach(function (id) { rows[id] = rows[id] || { up: 0, dn: 0 }; rows[id].dn = 1; });
      Object.keys(rows).forEach(function (id) {
        var g = integ(id, sid), r = rows[id];
        L.push("| " + CAS.systems[id].name + " | " + (r.up && r.dn ? "read & write-back" : r.dn ? "write-back" : "source") + " | " + (g.native ? "Native: " : "Custom: ") + g.how +
          " | " + ["—", "community / preview", "vendor"][g.mcp] + " | " + (g.a2a ? "yes" : "—") + " |");
      });
      if (y.unmatched.length) L.push("", "Other sources: " + y.unmatched.join("; "));
    }
    L.push("", "## Run-cost lines", "", "| Item | Monthly | Note |", "|---|---:|---|");
    e.run.items.forEach(function (i) { L.push("| " + i.label + " | " + money(i.monthly) + " | " + i.note + " |"); });
    L.push("", "_Indicative list prices and planning heuristics; validate with vendor pricing calculators and a scoped estimate._");
    return L.join("\n");
  }

  CAS.engine = { defaults: defaults, estimate: estimate, bom: bom, fit: fit, patterns: patterns, findUc: findUc, usage: usage, money: money, brief: brief, phases: PHASES,
                 systems: systems, integ: integ, fwFor: fwFor };
})();
