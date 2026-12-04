/* Lanes, capabilities and the six implementation stacks.
 * A use case lists the capabilities it needs; each stack maps a capability to concrete products.
 * That one mapping drives the board, the effort model and the run-cost model. */
(function () {
  var CAS = window.CAS = window.CAS || {};

  CAS.lanes = [
    { key: "src", id: "SRC", name: "Upstream sources & systems", step: "1", group: "src" },
    { key: "int", id: "INT", name: "Integrate & ingest", step: "2", group: "int", platform: true },
    { key: "dat", id: "DAT", name: "Data & knowledge", step: "3", group: "dat", platform: true },
    { key: "ai",  id: "AI",  name: "AI models & services", step: "4", group: "ai", platform: true },
    { key: "ag",  id: "AG",  name: "Agents & orchestration", step: "5", group: "ag", platform: true },
    { key: "ch",  id: "CH",  name: "Channels & experience", step: "6", group: "ch", platform: true },
    { key: "dn",  id: "DN",  name: "Downstream systems (write-back)", step: "7", group: "dn" },
    { key: "usr", id: "USR", name: "Users & outcomes", step: "8", group: "usr" }
  ];
  CAS.bands = [
    { key: "gov", id: "GOV", name: "Trust layer: AI gateway · MCP gateway · identity · guardrails · observability · data security", group: "gov" },
    { key: "dev", id: "DEV", name: "Build toolchain: agentic IDEs · CI/CD & ALM · agentic modernisation", group: "dev" }
  ];

  /* Capabilities. e = pro-code person-days [PoC, MVP/pilot, production hardening]; lc = effort factor on low-code stacks. */
  CAS.caps = {
    "int.conn":  { lane: "int", name: "SaaS / ERP / CRM connectors", e: [2, 8, 20], lc: 0.5 },
    "int.docs":  { lane: "int", name: "Document intake (email, scan, upload)", e: [1, 4, 10], lc: 0.5 },
    "int.stream":{ lane: "int", name: "Real-time events & IoT", e: [3, 10, 25], lc: 1.2 },
    "int.api":   { lane: "int", name: "API integration to systems of record", e: [2, 8, 20], lc: 0.6 },
    "dat.lake":  { lane: "dat", name: "Lakehouse / analytics store", e: [3, 12, 30], lc: 1 },
    "dat.op":    { lane: "dat", name: "Operational store & agent state", e: [1, 4, 10], lc: 0.5 },
    "dat.know":  { lane: "dat", name: "Knowledge index (RAG / vector)", e: [2, 8, 18], lc: 0.4 },
    "dat.sem":   { lane: "dat", name: "Semantic layer & conversational analytics", e: [3, 10, 25], lc: 0.7 },
    "dat.work":  { lane: "dat", name: "Work context (mail, files, meetings)", e: [1, 3, 8], lc: 0.3 },
    "ai.llm":    { lane: "ai", name: "Foundation models (LLM / multimodal)", e: [1, 4, 10], lc: 0.4 },
    "ai.idpc":   { lane: "ai", name: "IDP – classical OCR, forms & tables", e: [2, 8, 18], lc: 0.6 },
    "ai.idpg":   { lane: "ai", name: "IDP – GenAI schema extraction", e: [2, 6, 15], lc: 0.6 },
    "ai.nlp":    { lane: "ai", name: "Language AI (PII, classify, translate)", e: [1, 4, 10], lc: 0.6 },
    "ai.speech": { lane: "ai", name: "Speech & real-time voice", e: [3, 10, 25], lc: 0.7 },
    "ai.vision": { lane: "ai", name: "Vision & video analysis", e: [3, 10, 25], lc: 1 },
    "ai.ml":     { lane: "ai", name: "Predictive ML & forecasting", e: [5, 15, 35], lc: 1.1 },
    "ag.rt":     { lane: "ag", name: "Agent runtime & orchestration", e: [3, 10, 25], lc: 0.5 },
    "ag.multi":  { lane: "ag", name: "Multi-agent & A2A", e: [3, 10, 25], lc: 0.7 },
    "ag.tools":  { lane: "ag", name: "Tools via MCP", e: [2, 6, 15], lc: 0.6 },
    "ag.mem":    { lane: "ag", name: "Memory & long-term state", e: [1, 3, 8], lc: 0.7 },
    "ag.flow":   { lane: "ag", name: "Workflow & human-in-the-loop", e: [2, 8, 18], lc: 0.5 },
    "ag.cu":     { lane: "ag", name: "Computer use / RPA", e: [3, 10, 25], lc: 0.8 },
    "ag.code":   { lane: "ag", name: "Code interpreter / sandbox", e: [1, 3, 8], lc: 0.8 },
    "ag.prebuilt":{ lane: "ag", name: "Prebuilt business agents", e: [1, 5, 12], lc: 0.6 },
    "ch.m365":   { lane: "ch", name: "Teams / M365 Copilot / workspace chat", e: [1, 4, 8], lc: 0.3 },
    "ch.web":    { lane: "ch", name: "Web & mobile app", e: [3, 12, 30], lc: 0.5 },
    "ch.cc":     { lane: "ch", name: "Contact centre & voice", e: [4, 15, 35], lc: 0.7 },
    "ch.sor":    { lane: "ch", name: "Embedded in CRM / ERP", e: [2, 8, 20], lc: 0.5 },
    "ch.bi":     { lane: "ch", name: "Dashboards & BI", e: [2, 6, 15], lc: 0.7 },
    "ch.api":    { lane: "ch", name: "API / MCP / A2A endpoint for other agents", e: [1, 4, 10], lc: 1 },
    "gov.gw":    { lane: "gov", name: "AI gateway (tokens, routing, caching)" },
    "gov.mcpgw": { lane: "gov", name: "MCP gateway & tool registry" },
    "gov.id":    { lane: "gov", name: "Identity & agent identity" },
    "gov.safe":  { lane: "gov", name: "Guardrails & content safety" },
    "gov.obs":   { lane: "gov", name: "Observability & evaluations" },
    "gov.data":  { lane: "gov", name: "Data security, DLP & governance" },
    "gov.ctl":   { lane: "gov", name: "Agent control plane & registry" },
    "dev.ide":   { lane: "dev", name: "Agentic IDE / builder" },
    "dev.ops":   { lane: "dev", name: "CI/CD, IaC & ALM" },
    "dev.mod":   { lane: "dev", name: "Agentic modernisation & SRE" }
  };
  CAS.bandCaps = ["gov.gw", "gov.mcpgw", "gov.id", "gov.safe", "gov.obs", "gov.data", "gov.ctl", "dev.ide", "dev.ops", "dev.mod"];

  /* Patterns derived from capabilities (for filtering and the use-case card). */
  CAS.patterns = [
    ["RAG over knowledge", ["dat.know"]], ["Conversational analytics", ["dat.sem"]], ["Document intelligence", ["ai.idpc", "ai.idpg"]],
    ["Agentic multi-tool", ["ag.tools", "ag.code"]], ["Multi-agent", ["ag.multi"]], ["Voice & contact centre", ["ai.speech", "ch.cc"]],
    ["Vision & multimodal", ["ai.vision"]], ["Predictive ML + GenAI", ["ai.ml"]], ["Real-time / event-driven", ["int.stream"]],
    ["Process automation", ["ag.flow"]], ["Computer use / RPA", ["ag.cu"]], ["Prebuilt agents", ["ag.prebuilt"]]
  ];

  /* The six stacks: three clouds × (pro-code, low-code). */
  CAS.stacks = {
    azure: { cloud: "azure", mode: "pro", name: "Azure pro-code", short: "Azure · Pro", tag: "Microsoft Foundry + Agent Framework",
      blurb: "Foundry Agent Service with Microsoft Agent Framework, Azure AI services, Fabric and APIM AI gateway; publish to Teams/M365 Copilot via the Agents SDK.",
      start: [["Foundry Agent Service quickstart", "https://learn.microsoft.com/azure/ai-foundry/agents/quickstart"], ["Microsoft Agent Framework", "https://learn.microsoft.com/agent-framework/"], ["AI gateway in APIM", "https://learn.microsoft.com/azure/api-management/genai-gateway-capabilities"], ["Azure AI app templates (azd)", "https://azure.github.io/ai-app-templates/"]],
      map: {
        "int.conn": ["logicapps", "adf"], "int.docs": ["az-storage", "eventgrid"], "int.stream": ["eventhubs", "iothub"], "int.api": ["az-functions", "logicapps"],
        "dat.lake": ["fabric"], "dat.op": ["cosmos", "az-sql"], "dat.know": ["az-search"], "dat.sem": ["fabric-dataagent", "power-bi"], "dat.work": ["graph", "workiq"],
        "ai.llm": ["foundry-models"], "ai.idpc": ["az-docintel"], "ai.idpg": ["az-cu"], "ai.nlp": ["az-language", "az-translator"], "ai.speech": ["az-speech"],
        "ai.vision": ["az-vision", "az-videoindexer"], "ai.ml": ["az-ml"],
        "ag.rt": ["foundry-agent", "maf"], "ag.multi": ["maf", "a2a"], "ag.tools": ["foundry-agent", "az-mcp"], "ag.mem": ["foundry-agent", "cosmos"], "ag.flow": ["logicapps", "az-functions"],
        "ag.cu": ["foundry-cu"], "ag.code": ["foundry-agent", "az-containerapps"], "ag.prebuilt": ["d365-agents", "researcher-analyst"],
        "ch.m365": ["m365-agents-sdk", "teams", "m365-copilot"], "ch.web": ["az-containerapps", "az-appservice"], "ch.cc": ["acs", "d365-cc"], "ch.sor": ["d365"], "ch.bi": ["power-bi"], "ch.api": ["apim", "a2a"],
        "gov.gw": ["apim"], "gov.mcpgw": ["apim", "api-center"], "gov.id": ["entra", "entra-agentid"], "gov.safe": ["az-contentsafety"], "gov.obs": ["foundry-obs", "appinsights"],
        "gov.data": ["purview", "defender-ai", "keyvault"], "gov.ctl": ["agent365"], "dev.ide": ["gh-copilot", "vscode", "az-mcp"], "dev.ops": ["azd"], "dev.mod": ["gh-copilot-mod", "az-sre-agent"] },
      fit: { "ch.cc": 2, "dat.work": 3 } },
    mslc: { cloud: "azure", mode: "low", name: "Microsoft low-code", short: "Microsoft · Low", tag: "Copilot Studio + Power Platform + Dynamics 365 + M365",
      blurb: "Copilot Studio agents with Power Automate, AI Builder, Dataverse and Dynamics 365 agents, published to Teams and M365 Copilot and governed by Agent 365.",
      start: [["Copilot Studio quickstart", "https://learn.microsoft.com/microsoft-copilot-studio/fundamentals-get-started"], ["Copilot Studio + MCP", "https://learn.microsoft.com/microsoft-copilot-studio/agent-extend-action-mcp"], ["AI Builder document processing", "https://learn.microsoft.com/ai-builder/form-processing-model-overview"], ["Power Platform ALM", "https://learn.microsoft.com/power-platform/alm/"]],
      map: {
        "int.conn": ["pp-connectors"], "int.docs": ["sharepoint", "power-automate"], "int.stream": ["fabric"], "int.api": ["pp-connectors"],
        "dat.lake": ["fabric"], "dat.op": ["dataverse"], "dat.know": ["copilot-studio", "sharepoint"], "dat.sem": ["power-bi", "fabric-dataagent"], "dat.work": ["graph", "workiq"],
        "ai.llm": ["copilot-studio"], "ai.idpc": ["ai-builder"], "ai.idpg": ["ai-builder-prompts", "sharepoint"], "ai.nlp": ["ai-builder-prompts"], "ai.speech": ["copilot-studio", "az-speech"],
        "ai.vision": ["ai-builder-prompts", "az-vision"], "ai.ml": ["ai-builder", "fabric"],
        "ag.rt": ["copilot-studio"], "ag.multi": ["copilot-studio", "a2a"], "ag.tools": ["copilot-studio", "d365-mcp"], "ag.mem": ["dataverse"], "ag.flow": ["power-automate"],
        "ag.cu": ["pad"], "ag.code": ["copilot-studio"], "ag.prebuilt": ["d365-agents", "researcher-analyst"],
        "ch.m365": ["teams", "m365-copilot"], "ch.web": ["power-apps", "power-pages"], "ch.cc": ["d365-cc"], "ch.sor": ["d365"], "ch.bi": ["power-bi"], "ch.api": ["m365-agents-sdk"],
        "gov.gw": ["pp-admin"], "gov.mcpgw": ["pp-admin", "api-center"], "gov.id": ["entra", "entra-agentid"], "gov.safe": ["az-contentsafety"], "gov.obs": ["appinsights"],
        "gov.data": ["purview"], "gov.ctl": ["agent365", "pp-admin"], "dev.ide": ["copilot-studio", "vscode", "gh-copilot"], "dev.ops": ["pp-pipelines"], "dev.mod": ["gh-copilot-mod"] },
      fit: { "int.stream": 1, "ai.vision": 1, "ai.ml": 1, "ai.speech": 2, "ag.code": 2, "dat.lake": 2, "ch.web": 2, "ag.multi": 2, "ch.api": 2 } },
    aws: { cloud: "aws", mode: "pro", name: "AWS pro-code", short: "AWS · Pro", tag: "Bedrock + AgentCore + Strands",
      blurb: "Strands (or any framework) on Bedrock AgentCore with Bedrock models, Knowledge Bases, Data Automation, Guardrails and AgentCore Gateway for MCP tools.",
      start: [["AgentCore getting started", "https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html"], ["Strands Agents quickstart", "https://strandsagents.com/latest/documentation/docs/user-guide/quickstart/"], ["Bedrock Data Automation", "https://docs.aws.amazon.com/bedrock/latest/userguide/bda.html"], ["Generative AI samples", "https://github.com/aws-samples/amazon-bedrock-samples"]],
      map: {
        "int.conn": ["appflow", "glue"], "int.docs": ["s3", "eventbridge"], "int.stream": ["kinesis", "iot"], "int.api": ["apigw", "lambda"],
        "dat.lake": ["s3", "redshift"], "dat.op": ["dynamodb", "aurora"], "dat.know": ["bedrock-kb", "s3-vectors", "opensearch"], "dat.sem": ["bedrock-kb", "quick"], "dat.work": ["quick"],
        "ai.llm": ["bedrock", "nova"], "ai.idpc": ["textract", "a2i"], "ai.idpg": ["bda"], "ai.nlp": ["comprehend", "translate"], "ai.speech": ["transcribe", "nova-sonic"],
        "ai.vision": ["rekognition", "bda"], "ai.ml": ["sagemaker"],
        "ag.rt": ["agentcore", "strands"], "ag.multi": ["strands", "a2a"], "ag.tools": ["agentcore-gateway", "aws-mcp"], "ag.mem": ["agentcore"], "ag.flow": ["stepfn"],
        "ag.cu": ["nova-act", "agentcore"], "ag.code": ["agentcore"], "ag.prebuilt": ["connect", "quick"],
        "ch.m365": ["quick"], "ch.web": ["amplify", "ecs"], "ch.cc": ["connect"], "ch.sor": ["sor-generic"], "ch.bi": ["quick"], "ch.api": ["apigw", "agentcore-gateway"],
        "gov.gw": ["apigw", "litellm"], "gov.mcpgw": ["agentcore-gateway"], "gov.id": ["iam-ic", "agentcore-identity"], "gov.safe": ["bedrock-guardrails"], "gov.obs": ["cloudwatch", "bedrock-eval"],
        "gov.data": ["lakeformation", "kms"], "gov.ctl": ["agentcore-identity"], "dev.ide": ["kiro", "q-developer", "aws-mcp"], "dev.ops": ["cdk"], "dev.mod": ["aws-transform", "aws-devops-agent"] },
      fit: { "dat.work": 1, "ch.m365": 2, "ch.sor": 2 } },
    awslc: { cloud: "aws", mode: "low", name: "AWS low-code", short: "AWS · Low", tag: "Quick Suite + Bedrock Agents/Flows + Connect",
      blurb: "Amazon Quick Suite agents, Flows and Automate for business users, configuration-based Bedrock Agents and Flows, and Amazon Connect for customer channels.",
      start: [["Amazon Quick Suite", "https://aws.amazon.com/quicksuite/"], ["Bedrock Agents", "https://docs.aws.amazon.com/bedrock/latest/userguide/agents.html"], ["Bedrock Flows", "https://docs.aws.amazon.com/bedrock/latest/userguide/flows.html"], ["Amazon Connect AI agents", "https://docs.aws.amazon.com/connect/latest/adminguide/connect-ai-agent.html"]],
      map: {
        "int.conn": ["quick", "appflow"], "int.docs": ["s3"], "int.stream": ["kinesis"], "int.api": ["quick", "agentcore-gateway"],
        "dat.lake": ["quick", "s3"], "dat.op": ["dynamodb"], "dat.know": ["quick", "bedrock-kb"], "dat.sem": ["quick"], "dat.work": ["quick"],
        "ai.llm": ["bedrock"], "ai.idpc": ["textract"], "ai.idpg": ["bda"], "ai.nlp": ["comprehend"], "ai.speech": ["connect", "transcribe"],
        "ai.vision": ["bda"], "ai.ml": ["sm-canvas"],
        "ag.rt": ["quick", "bedrock-agents"], "ag.multi": ["bedrock-agents"], "ag.tools": ["agentcore-gateway"], "ag.mem": ["bedrock-agents"], "ag.flow": ["quick", "bedrock-flows"],
        "ag.cu": ["quick", "nova-act"], "ag.code": ["bedrock-agents"], "ag.prebuilt": ["connect", "quick"],
        "ch.m365": ["quick"], "ch.web": ["amplify"], "ch.cc": ["connect"], "ch.sor": ["sor-generic"], "ch.bi": ["quick"], "ch.api": ["apigw"],
        "gov.gw": ["apigw"], "gov.mcpgw": ["agentcore-gateway"], "gov.id": ["iam-ic", "agentcore-identity"], "gov.safe": ["bedrock-guardrails"], "gov.obs": ["cloudwatch", "bedrock-eval"],
        "gov.data": ["lakeformation", "kms"], "gov.ctl": ["agentcore-identity"], "dev.ide": ["kiro", "quick"], "dev.ops": ["cdk"], "dev.mod": ["aws-transform"] },
      fit: { "int.stream": 1, "ai.ml": 2, "ch.web": 2, "ag.cu": 2, "ai.vision": 2, "dat.op": 2, "dat.work": 2, "ag.multi": 2, "ch.sor": 2, "ch.api": 2 } },
    gcp: { cloud: "gcp", mode: "pro", name: "Google Cloud pro-code", short: "GCP · Pro", tag: "Agent Platform + ADK + Agent Engine",
      blurb: "ADK agents on Agent Engine with Gemini models, Vertex AI Search/RAG Engine, Document AI, BigQuery and Apigee as AI & MCP gateway.",
      start: [["ADK quickstart", "https://google.github.io/adk-docs/get-started/quickstart/"], ["Agent Engine overview", "https://cloud.google.com/vertex-ai/generative-ai/docs/agent-engine/overview"], ["Agent Starter Pack", "https://github.com/GoogleCloudPlatform/agent-starter-pack"], ["Google-managed MCP servers", "https://cloud.google.com/mcp"]],
      map: {
        "int.conn": ["app-integration", "datastream"], "int.docs": ["gcs", "pubsub"], "int.stream": ["pubsub", "dataflow"], "int.api": ["apigee", "cloud-run"],
        "dat.lake": ["bigquery"], "dat.op": ["alloydb", "firestore"], "dat.know": ["vertex-search", "vector-search"], "dat.sem": ["bq-ca", "looker"], "dat.work": ["google-workspace"],
        "ai.llm": ["gemini-models"], "ai.idpc": ["docai"], "ai.idpg": ["docai-gen", "gemini-models"], "ai.nlp": ["nl-api", "translation"], "ai.speech": ["stt"],
        "ai.vision": ["vision-ai"], "ai.ml": ["vertex-ml", "bigquery"],
        "ag.rt": ["agent-engine", "adk"], "ag.multi": ["adk", "a2a"], "ag.tools": ["gcp-mcp", "apigee"], "ag.mem": ["agent-engine"], "ag.flow": ["workflows", "app-integration"],
        "ag.cu": ["gemini-cu"], "ag.code": ["agent-engine"], "ag.prebuilt": ["gemini-enterprise", "ces"],
        "ch.m365": ["gemini-enterprise", "google-workspace"], "ch.web": ["cloud-run", "firebase"], "ch.cc": ["ces"], "ch.sor": ["sor-generic"], "ch.bi": ["looker"], "ch.api": ["apigee", "a2a"],
        "gov.gw": ["apigee"], "gov.mcpgw": ["apigee", "cloud-api-registry"], "gov.id": ["gcp-iam"], "gov.safe": ["model-armor"], "gov.obs": ["gcp-obs"],
        "gov.data": ["sdp", "scc"], "gov.ctl": ["cloud-api-registry", "gemini-enterprise"], "dev.ide": ["gemini-code-assist", "antigravity", "gemini-cli"], "dev.ops": ["gcp-devops"], "dev.mod": ["jules", "gemini-cloud-assist"] },
      fit: { "dat.work": 2, "ch.sor": 2 } },
    gcplc: { cloud: "gcp", mode: "low", name: "Google low-code", short: "Google · Low", tag: "Gemini Enterprise + Agent Designer + AppSheet",
      blurb: "Gemini Enterprise Agent Designer and prebuilt agents with connectors, Application Integration, AppSheet apps, Document AI Workbench and Customer Engagement Suite.",
      start: [["Gemini Enterprise", "https://cloud.google.com/gemini-enterprise"], ["Agent Designer", "https://cloud.google.com/gemini/enterprise/docs/agent-designer"], ["Document AI Workbench", "https://cloud.google.com/document-ai/docs/workbench/build-custom-processor"], ["Conversational Agents", "https://cloud.google.com/dialogflow/cx/docs"]],
      map: {
        "int.conn": ["gemini-enterprise", "app-integration"], "int.docs": ["google-workspace"], "int.stream": ["pubsub"], "int.api": ["app-integration"],
        "dat.lake": ["bigquery"], "dat.op": ["appsheet"], "dat.know": ["gemini-enterprise"], "dat.sem": ["bq-ca", "looker"], "dat.work": ["google-workspace"],
        "ai.llm": ["gemini-models"], "ai.idpc": ["docai"], "ai.idpg": ["docai-gen"], "ai.nlp": ["nl-api"], "ai.speech": ["ces"],
        "ai.vision": ["vision-ai"], "ai.ml": ["bigquery"],
        "ag.rt": ["gemini-enterprise"], "ag.multi": ["gemini-enterprise", "a2a"], "ag.tools": ["gcp-mcp"], "ag.mem": ["gemini-enterprise"], "ag.flow": ["app-integration", "appsheet"],
        "ag.cu": ["gemini-cu"], "ag.code": ["gemini-enterprise"], "ag.prebuilt": ["gemini-enterprise", "ces"],
        "ch.m365": ["gemini-enterprise", "google-workspace"], "ch.web": ["appsheet"], "ch.cc": ["ces"], "ch.sor": ["sor-generic"], "ch.bi": ["looker"], "ch.api": ["apigee"],
        "gov.gw": ["apigee"], "gov.mcpgw": ["cloud-api-registry"], "gov.id": ["gcp-iam"], "gov.safe": ["model-armor"], "gov.obs": ["gcp-obs"],
        "gov.data": ["sdp"], "gov.ctl": ["gemini-enterprise", "cloud-api-registry"], "dev.ide": ["gemini-enterprise", "antigravity"], "dev.ops": ["gcp-devops"], "dev.mod": ["jules"] },
      fit: { "int.stream": 1, "ai.ml": 2, "ag.cu": 1, "ch.web": 2, "ai.speech": 2, "ag.code": 2, "ch.sor": 2, "ch.api": 2, "dat.op": 2 } }
  };
  CAS.stackOrder = ["azure", "mslc", "aws", "awslc", "gcp", "gcplc"];
  CAS.clouds = { azure: { name: "Azure", pro: "azure", low: "mslc" }, aws: { name: "AWS", pro: "aws", low: "awslc" }, gcp: { name: "Google Cloud", pro: "gcp", low: "gcplc" } };

  /* Unit prices used by the run-cost model (indicative USD). Model tiers are per 1M tokens [input, output]. */
  CAS.pricing = {
    tiers: {
      azure: { eco: [0.25, 2], std: [1.25, 10], prem: [3, 15], names: { eco: "GPT-5 mini-class", std: "GPT-5-class", prem: "Claude Sonnet-class" } },
      aws:   { eco: [0.30, 2.5], std: [1, 5], prem: [3, 15], names: { eco: "Nova / Haiku-lite class", std: "Claude Haiku-class", prem: "Claude Sonnet-class" } },
      gcp:   { eco: [0.30, 2.5], std: [2, 12], prem: [3, 15], names: { eco: "Gemini Flash-class", std: "Gemini Pro-class", prem: "Claude Sonnet-class (Model Garden)" } }
    },
    copilotCredit: 0.01,          // pay-as-you-go per Copilot Credit
    m365CopilotSeat: 30, quickPro: 20, quickEnt: 40, geSeat: 30, powerApps: 20, powerAutomate: 15, pbiPro: 14, rpaBot: 150, d365cc: 110,
    idpc: { azure: 10, mslc: 30, aws: 50, awslc: 50, gcp: 30, gcplc: 30 },    // per 1k pages
    idpg: { azure: 10, mslc: 30, aws: 40, awslc: 40, gcp: 30, gcplc: 30 },
    voice: { azure: 0.03, mslc: 0.03, aws: 0.03, awslc: 0.03, gcp: 0.025, gcplc: 0.03 },   // per minute speech AI
    ccMin: { aws: 0.038, awslc: 0.038, gcp: 0.045, gcplc: 0.045, acs: 0.013 }           // per minute contact centre usage
  };
})();
