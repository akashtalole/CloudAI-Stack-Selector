/* Archify integration: turns a use case on an Azure, AWS or Google Cloud stack into a typed JSON spec for
 * archify-azure (https://github.com/akashtalole/archify-azure), archify-aws (https://github.com/akashtalole/archify-aws)
 * or archify-gcp (https://github.com/akashtalole/archify-gcp).
 * Those skills render enterprise-grade diagrams with the official icons, plus a Cost tab (retail price lists),
 * a Well-Architected review tab and a draw.io export. The board stays the fast whiteboard; archify is the deliverable.
 * The same function runs in the browser (download spec / agent prompt) and in scripts/build-archify.mjs (pre-rendering). */
(function () {
  var CAS = window.CAS, E = CAS.engine;

  var TOOL = {
    azure: { name: "archify-azure", repo: "https://github.com/akashtalole/archify-azure", cloudKind: "azure-cloud", extKind: "on-premises" },
    aws: { name: "archify-aws", repo: "https://github.com/akashtalole/archify-aws", cloudKind: "aws-cloud", extKind: "corporate-dc" },
    gcp: { name: "archify-gcp", repo: "https://github.com/akashtalole/archify-gcp", cloudKind: "gcp-cloud", extKind: "on-premises" }
  };
  var SUPPORTED = { azure: "azure", mslc: "azure", aws: "aws", awslc: "aws", gcp: "gcp", gcplc: "gcp" };

  /* Product id -> archify icon id. A missing entry falls back to a general icon; "" means "not a box" (SDKs and protocols
   * are shown as a sub-label on the runtime instead). Every id here is checked by `validate` in the build script. */
  var ICON = {
    azure: {
      logicapps: "logic-apps", adf: "data-factories", "az-storage": "storage-accounts", eventgrid: "event-grid-topics", eventhubs: "event-hubs",
      iothub: "iot-hub", "az-functions": "function-apps", fabric: "fabric", cosmos: "cosmos-db", "az-sql": "sql-database", "az-search": "cognitive-search",
      "fabric-dataagent": "fabric-data-agent", "power-bi": "fabric-power-bi", "foundry-models": "foundry-models", "az-docintel": "form-recognizers",
      "az-cu": "cognitive-services", "az-language": "language", "az-translator": "translator-text", "az-speech": "speech-services", "az-vision": "computer-vision",
      "az-videoindexer": "video-indexer", "az-ml": "machine-learning", "foundry-agent": "foundry-agent-service", "az-mcp": "api-center", "foundry-cu": "foundry-agent-service",
      "az-containerapps": "container-apps-environments", "az-appservice": "app-services", acs: "communication-services", "d365-cc": "dynamics-365-contact-center",
      d365: "dynamics-365", "d365-agents": "dynamics-365", apim: "api-management-services", "api-center": "api-center", entra: "entra-id-protection",
      "entra-agentid": "entra-managed-identities", "az-contentsafety": "content-safety", "foundry-obs": "ai-foundry", appinsights: "application-insights",
      purview: "data-catalog", "defender-ai": "defender-for-cloud", keyvault: "key-vaults", agent365: "agent-365", "az-health": "fhir-service", sentinel: "sentinel",
      "m365-agents-sdk": "bot-services", "copilot-studio": "copilot-studio", "power-automate": "power-automate", dataverse: "dataverse", "d365-mcp": "dataverse",
      "ai-builder": "ai-builder", "ai-builder-prompts": "ai-builder", pad: "power-automate", "power-apps": "power-apps", "power-pages": "power-pages",
      "pp-connectors": "logic-apps-custom-connector", "pp-admin": "microsoft-power-platform", bc: "dynamics-365-business-central", exchange: "exchange-access",
      maf: "", a2a: "", "semantic-kernel": "", langgraph: "", crewai: "", "openai-agents-sdk": "", "claude-agent-sdk": "", llamaindex: "", "pydantic-ai": "",
      haystack: "", dspy: "", agno: "", smolagents: "", mastra: "", "vercel-ai-sdk": "", beeai: "", autogen: "", "spring-ai": "", strands: "", adk: "", genkit: "", "agent-squad": ""
    },
    aws: {
      appflow: "appflow", glue: "glue", s3: "simple-storage-service", eventbridge: "eventbridge", kinesis: "kinesis", iot: "iot-core", apigw: "api-gateway",
      lambda: "lambda", redshift: "redshift", dynamodb: "dynamodb", aurora: "aurora", "bedrock-kb": "bedrock", "s3-vectors": "res:simple-storage-service:s3-vectors",
      opensearch: "opensearch-service", quick: "quick", bedrock: "bedrock", nova: "nova", "nova-sonic": "nova", "nova-act": "nova", textract: "textract",
      a2i: "augmented-ai-a2i", bda: "bedrock", comprehend: "comprehend", translate: "translate", transcribe: "transcribe", rekognition: "rekognition",
      sagemaker: "sagemaker-ai", "sm-canvas": "sagemaker-ai", agentcore: "bedrock-agentcore", "agentcore-gateway": "bedrock-agentcore",
      "agentcore-identity": "bedrock-agentcore", "aws-mcp": "bedrock-agentcore", stepfn: "step-functions", connect: "connect", amplify: "amplify",
      ecs: "fargate", "iam-ic": "cognito", "bedrock-guardrails": "bedrock", cloudwatch: "cloudwatch", "bedrock-eval": "bedrock", lakeformation: "lake-formation",
      kms: "key-management-service", healthscribe: "healthscribe", healthlake: "healthlake", guardduty: "guardduty", "aws-supplychain": "supply-chain",
      "bedrock-agents": "bedrock", "bedrock-flows": "bedrock",
      strands: "", a2a: "", "agent-squad": "", maf: "", adk: "", genkit: "", langgraph: "", crewai: "", "openai-agents-sdk": "", "claude-agent-sdk": "", llamaindex: "",
      "pydantic-ai": "", haystack: "", dspy: "", agno: "", smolagents: "", mastra: "", "vercel-ai-sdk": "", beeai: "", autogen: "", "spring-ai": "", "semantic-kernel": "",
      litellm: "", "sor-generic": ""
    },
    gcp: {
      "agent-engine": "category-agents", "gemini-enterprise": "category-agents", alloydb: "alloydb", apigee: "apigee-api-platform",
      "app-integration": "connectors", appsheet: "category-web-mobile", bigquery: "bigquery", "bq-ca": "data-qna", ces: "contact-center-ai",
      "cloud-api-registry": "cloud-apis", "cloud-run": "cloud-run", dataflow: "dataflow", datastream: "datastream", docai: "document-ai",
      "docai-gen": "document-ai", firebase: "category-web-mobile", firestore: "firestore", "gcp-devops": "cloud-build",
      "gcp-iam": "identity-and-access-management", "gcp-mcp": "category-integration-services", "gcp-obs": "cloud-ops", gcs: "cloud-storage",
      "gemini-cu": "vertexai", "gemini-models": "vertexai", "google-workspace": "category-collaboration", looker: "looker",
      "model-armor": "cloud-armor", "nl-api": "cloud-natural-language-api", pubsub: "pubsub", scc: "security-command-center",
      sdp: "data-loss-prevention-api", stt: "speech-to-text", translation: "cloud-translation-api", "vector-search": "vertexai",
      "vertex-ml": "ai-platform-unified", "vertex-search": "vertexai", "vision-ai": "cloud-vision-api", workflows: "workflows",
      "gemini-cloud-assist": "", "gemini-code-assist": "", "gemini-cli": "", jules: "", antigravity: "",
      adk: "", a2a: "", genkit: "", maf: "", strands: "", "agent-squad": "", langgraph: "", crewai: "", "openai-agents-sdk": "", "claude-agent-sdk": "",
      llamaindex: "", "pydantic-ai": "", haystack: "", dspy: "", agno: "", smolagents: "", mastra: "", "vercel-ai-sdk": "", beeai: "", autogen: "",
      "spring-ai": "", "semantic-kernel": "", litellm: "", "sor-generic": ""
    }
  };
  var FALLBACK = { azure: { app: "gen:browser", ext: "gen:server-farm", people: "users", chat: "gen:browser" },
                   aws: { app: "generic-application", ext: "office-building", people: "users", chat: "chat" },
                   gcp: { app: "gen:browser", ext: "gen:server-farm", people: "gen:users", chat: "gen:mobile" } };
  /* Enterprise systems that have a first-party icon in the catalog. */
  var SYS_ICON = { azure: { d365: "dynamics-365", bc: "dynamics-365-business-central", exchange: "exchange-access" }, aws: {}, gcp: { "google-workspace": "category-collaboration" } };
  var LIMIT = { ch: 2, ag: 3, ai: 4, dat: 3, int: 2 };

  function supported(sid) { return !!SUPPORTED[sid]; }
  function tool(sid) { return TOOL[SUPPORTED[sid]]; }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40); }
  function short(name) { return name.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim(); }
  function fileBase(uc, sid) { return sid + "/" + uc.id; }

  function spec(d, uc, sid, o) {
    o = o || {};
    var cloud = SUPPORTED[sid], T = TOOL[cloud], I = ICON[cloud], F = FALLBACK[cloud], st = CAS.stacks[sid];
    var b = E.bom(uc, sid, o), y = b.sys, used = {}, nodes = {}, sdk = [];
    function lane(k) { return b.lanes[k] ? b.lanes[k].list.map(function (t) { return t.p.id; }) : []; }
    function first(cap) { return (st.map[cap] || []).filter(function (pid) { return I[pid] !== "" && CAS.products[pid]; })[0]; }
    function node(pid, sub, nid) {
      var p = CAS.products[pid]; if (!p) return null;
      if (I[pid] === "") { sdk.push(short(p.name)); return null; }
      nid = nid || "n-" + slug(pid);
      if (used[nid]) return null;
      used[nid] = true;
      var n = { id: nid, icon: I[pid] || F.app, label: short(p.name) };
      if (sub) n.sublabel = sub;
      nodes[pid] = nid;
      return n;
    }
    function capOf(pid, k) {
      var t = b.lanes[k] && b.lanes[k].map[pid]; if (!t) return "";
      var n = t.caps.filter(function (c) { return CAS.caps[c]; }).map(function (c) { return CAS.caps[c].name.split(" (")[0]; });
      return n.length ? n[0].charAt(0).toLowerCase() + n[0].slice(1) : (t.caps.indexOf("industry") >= 0 ? "industry add-on" : "");
    }
    function col(id, kind, label, list, icon) {
      list = list.filter(Boolean); if (!list.length) return null;
      var g = { id: id, kind: kind, layout: "column", gap: 56, children: list };
      if (label != null) g.label = label;
      if (icon) g.icon = icon;
      return g;
    }
    // trust-layer picks (front door + ops column)
    var gw = first("gov.gw"), mcpgw = uc.caps.indexOf("ag.tools") >= 0 ? first("gov.mcpgw") : null, idp = first("gov.id"),
        safe = first("gov.safe"), obs = first("gov.obs"), dsec = (st.map["gov.data"] || []).filter(function (pid) { return I[pid]; });
    var chN = lane("ch").slice(0, LIMIT.ch).map(function (pid) { return node(pid, capOf(pid, "ch")); });
    var front = [node(idp, "sign-in, agent identity"), node(gw, "AI gateway: auth, token limits")];
    var SKIP = { "az-mcp": 1, "aws-mcp": 1, "api-center": 1, "agentcore-gateway": 1, "gcp-mcp": 1, "cloud-api-registry": 1 }; // tool catalogs: the MCP gateway box stands for them
    var agN = lane("ag").filter(function (pid) { return !SKIP[pid]; }).slice(0, LIMIT.ag + 2).map(function (pid) { return node(pid, capOf(pid, "ag")); }).filter(Boolean).slice(0, LIMIT.ag);
    if (agN.length && sdk.length) agN[0].sublabel = sdk.slice(0, 2).join(" + ");
    var aiN = [node(safe, cloud === "aws" ? "Guardrails: prompt & output screening" : cloud === "gcp" ? "prompt & response screening" : "Guardrails: prompt shields, filters")]
      .concat(lane("ai").slice(0, LIMIT.ai).map(function (pid) { return node(pid, capOf(pid, "ai")); }));
    var datN = lane("dat").slice(0, LIMIT.dat).map(function (pid) { return node(pid, capOf(pid, "dat")); });
    var intN = (mcpgw && mcpgw !== gw ? [node(mcpgw, "MCP gateway: tool registry & policy")] : [])
      .concat(lane("int").slice(0, LIMIT.int).map(function (pid) { return node(pid, capOf(pid, "int")); }));
    var opsN = [node(obs, "traces, evaluations")].concat(dsec.slice(0, 2).map(function (pid) { return node(pid, "data security"); }));
    // enterprise systems (outside the cloud)
    var sysIds = [], sysN = [];
    y.up.forEach(function (sl) { if (sysIds.length < 4 && sysIds.indexOf(sl.ids[0]) < 0) sysIds.push(sl.ids[0]); });
    y.down.forEach(function (id) { if (sysIds.length < 6 && sysIds.indexOf(id) < 0) sysIds.push(id); });
    sysIds.forEach(function (id) {
      var s = CAS.systems[id], g = E.integ(id, sid), role = y.down.indexOf(id) >= 0 ? (y.up.some(function (sl) { return sl.ids[0] === id; }) ? "source + write-back" : "write-back") : "source";
      var nid = "s-" + slug(id);
      used[nid] = true;
      sysN.push({ id: nid, icon: SYS_ICON[cloud][id] || F.ext, label: short(s.name), sublabel: role + (g.native ? " · connector" : " · custom API") + (s.mcp === 2 ? " · MCP" : "") });
    });

    var groups = [
      col("g-ch", "stack", null, chN),
      col("g-front", "stack", null, front),
      col("g-agents", "custom", "Agents & orchestration", agN, I[(st.map["ag.rt"] || [])[0]] || ({ aws: "bedrock-agentcore", gcp: "category-agents" }[cloud] || "foundry-agent-service")),
      col("g-ai", "custom", "AI models & services", aiN, { aws: "bedrock", gcp: "vertexai" }[cloud] || "ai-foundry"),
      col("g-dat", "generic", "Data & knowledge", datN),
      col("g-int", "generic", "Integration & tools", intN),
      col("g-ops", "stack", null, opsN)
    ].filter(Boolean);
    var cloudGroup = { id: "g-cloud", kind: T.cloudKind, label: st.name + " · " + st.tag, layout: "row", gap: 72, children: groups };
    var root = { layout: "row", gap: 80, children: [{ id: "users", icon: F.people, label: short(uc.users[0] || "Users"), sublabel: uc.users.slice(1, 3).join(", ") }, cloudGroup] };
    if (sysN.length) root.children.push({ id: "g-ext", kind: T.extKind, label: "Enterprise systems", layout: "column", gap: 56, children: sysN });

    // edges: numbered primary path, dashed control / telemetry
    var edges = [], step = 1, id = function (pid) { return pid && nodes[pid]; };
    function edge(a, z, label, dashed, numbered) {
      if (!a || !z || a === z) return;
      var e = { from: a, to: z };
      if (numbered) e.step = step++;
      if (label) e.label = label;
      if (dashed) e.style = "dashed";
      edges.push(e);
    }
    var ch0 = chN.filter(Boolean)[0], ag0 = agN[0], gwId = id(gw), ai = aiN.filter(Boolean), dat = datN.filter(Boolean), int = intN.filter(Boolean);
    var entry = ch0 ? ch0.id : gwId || (ag0 && ag0.id);
    edge("users", entry, uc.ext ? "HTTPS" : "chat / app", false, true);
    if (ch0 && gwId) edge(ch0.id, gwId, "API call", false, true);
    if (ag0) edge(gwId || (ch0 && ch0.id), ag0.id, "invoke agent", false, true);
    if (id(idp) && gwId) edge(id(idp), gwId, "validates", true);
    var orch = ag0 ? ag0.id : gwId;
    if (id(safe)) edge(orch, id(safe), "screen", false, true);
    var know = dat.filter(function (n) { return /search|knowledge|vector|opensearch|s3-vectors|bedrock-kb|alloydb/.test(n.id); })[0] || dat[0];
    if (know) edge(orch, know.id, "retrieve", false, true);
    var model = ai.filter(function (n) { return n.id !== id(safe); })[0];
    if (model) edge(orch, model.id, "grounded prompt", false, true);
    ai.filter(function (n) { return n !== model && n.id !== id(safe); }).forEach(function (n) { edge(orch, n.id, "", true); });
    var tools = int[0] && int[0].id;
    if (tools) edge(orch, tools, id(mcpgw) === tools ? "tool call (MCP)" : "API / connector", false, true);
    var hub = tools || orch;
    sysN.forEach(function (n) {
      if (/^source \+ write-back/.test(n.sublabel)) { edge(hub, n.id, "read / write-back", false); edges[edges.length - 1].arrow = "both"; }
      else if (/^write-back/.test(n.sublabel)) edge(hub, n.id, "write-back", false);
      else edge(n.id, hub, "read", true);
    });
    var lake = dat.filter(function (n) { return n !== know; })[0];
    var ingest = int.filter(function (n) { return n.id !== id(mcpgw); })[0];
    if (lake && ingest) edge(ingest.id, lake.id, "ingest", true);
    opsN.filter(Boolean).slice(0, 1).forEach(function (n) { edge(orch, n.id, "telemetry", true); });

    var fw = b.fw ? CAS.products[b.fw.id].name : null;
    var vol = Object.assign({}, uc.vol, o.vol || {});
    return {
      meta: {
        title: uc.title + " on " + st.name,
        subtitle: d.name + " · " + CAS.autonomy[uc.aut] + " · " + E.patterns(uc).join(", ") + (fw ? " · " + fw : ""),
        lens: ["framework", "generative-ai"],
        output: "out/" + uc.id + ".html",
        cost: { note: "Planning volumes from CloudAI Stack Selector: " + (vol.u || 0).toLocaleString("en-US") + " users, " + (vol.x || 0).toLocaleString("en-US") +
          " interactions/month" + (vol.pg ? ", " + vol.pg.toLocaleString("en-US") + " pages/month" : "") + (vol.vm ? ", " + vol.vm.toLocaleString("en-US") + " voice minutes/month" : "") +
          ". Add per-node usage for a sharper estimate." }
      },
      root: root,
      edges: edges
    };
  }

  function json(d, uc, sid, o) { return JSON.stringify(spec(d, uc, sid, o), null, 2); }
  function commands(uc, sid) {
    var T = tool(sid);
    return "git clone " + T.repo + " && cd " + T.name + "\n" +
      "node bin/" + T.name + ".mjs finalize ../" + uc.id + "." + sid + ".spec.json --json   # HTML (Diagram · Cost · Well-Architected) + SVG + PNG + draw.io";
  }
  function prompt(d, uc, sid, o) {
    var T = tool(sid), st = CAS.stacks[sid], y = E.systems(uc);
    return "Use the " + T.name + " skill (" + T.repo + ") to produce an enterprise-grade architecture diagram for this use case.\n\n" +
      "Use case: " + uc.title + " (" + d.name + ")\nStack: " + st.name + " — " + st.tag + "\nProblem: " + uc.problem + "\nValue: " + uc.value + "\n" +
      "Upstream systems: " + (y.up.map(function (sl) { return sl.text; }).concat(y.unmatched).join("; ") || "none named") + "\n" +
      "Write-back targets: " + (y.down.map(function (id) { return CAS.systems[id].name; }).join("; ") || "none") + "\n\n" +
      "Start from the attached spec (generated by CloudAI Stack Selector), then follow the skill workflow: check icons, refine the layout " +
      "(show identity, the AI gateway, guardrails, the knowledge index, invocation logging and private connectivity explicitly), add realistic `usage` " +
      "per node, run `finalize`, look at the PNG, and report the monthly cost (with confidence) and the Well-Architected findings by risk. " +
      "Also produce a `sequence` diagram of one request through the agent and its tool calls.\n\nSpec:\n```json\n" + json(d, uc, sid, o) + "\n```";
  }

  /* Pre-rendered diagrams (site/archify/manifest.json, built in CI). Resolves to null when absent (e.g. local file://). */
  var mf = null;
  function manifest() {
    if (!mf) mf = (typeof fetch === "function" ? fetch("archify/manifest.json").then(function (r) { return r.ok ? r.json() : null; }) : Promise.resolve(null))
      .catch(function () { return null; });
    return mf;
  }
  function entry(m, sid, ucId) { return m && m.diagrams && m.diagrams[sid] && m.diagrams[sid][ucId] || null; }
  function findingsText(rv) {
    if (!rv || !rv.findings) return "";
    var f = rv.findings, parts = ["Critical", "High", "Medium", "Low"].filter(function (k) { return f[k]; }).map(function (k) { return f[k] + " " + k.toLowerCase(); });
    var c = rv.consider ? rv.consider + " to consider" : "";
    return parts.length ? parts.join(", ") + (c ? ", " + c : "") : c ? "no risk findings, " + c : "no findings";
  }

  CAS.archify = { manifest: manifest, entry: entry, findingsText: findingsText, supported: supported, tool: tool, spec: spec, json: json, prompt: prompt, commands: commands, fileBase: fileBase, tools: TOOL, icons: ICON };
})();
