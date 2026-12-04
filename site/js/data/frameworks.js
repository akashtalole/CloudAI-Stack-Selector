/* Agentic AI frameworks: cloud-native SDKs, managed runtimes, independent open source, low-code builders and supporting layers.
 * Row: [productId, type, languages, licence, multiAgent, mcp, a2a, memory, durable, otel, bestFor, effortFactor, host?]
 *   type     : native (cloud vendor's OSS SDK) · managed (cloud-hosted runtime / builder) · oss (independent open source) ·
 *              builder (open-source visual / low-code builder) · layer (memory, durable execution, protocol plumbing)
 *   mcp, a2a : 2 built in · 1 via adapter / community · 0 none
 *   effort   : multiplier on agent-lane build effort vs the cloud's native SDK (1 = same)
 *   host     : optional { azure, aws, gcp } override of where it runs; defaults depend on type
 * New framework products (not already in products.js) are defined in NEW below. Late-2026 snapshot: verify versions. */
(function () {
  var CAS = window.CAS;
  var NEW = [
    ["semantic-kernel", "AZ", "Agent SDK / framework", "Semantic Kernel (legacy)", "G", "P", 1, "Maintenance", "Free, open source (.NET, Python, Java)", "Microsoft's earlier orchestration SDK. Still supported, but new work should target Microsoft Agent Framework, which merges Semantic Kernel and AutoGen.", "https://learn.microsoft.com/semantic-kernel/"],
    ["autogen", "IND", "Agent SDK / framework", "AutoGen / AG2", "G", "P", 1, "Maintenance", "Free, open source", "Conversational multi-agent research framework. Microsoft AutoGen is in maintenance (folded into Agent Framework); AG2 is the community-led fork.", "https://ag2.ai/"],
    ["genkit", "GCP", "Agent SDK / framework", "Genkit", "G", "P", 1, "GA", "Free, open source (JS/TS, Go, Python)", "Google's open-source framework for AI-powered apps: flows, tool calling, RAG, MCP plugin, evaluation, deploys to Cloud Run / Firebase.", "https://genkit.dev/"],
    ["agent-squad", "AWS", "Agent SDK / framework", "Agent Squad (AWS Labs)", "G", "P", 0, "GA", "Free, open source (Python, TypeScript)", "Lightweight multi-agent orchestrator that routes conversations between specialised agents (formerly Multi-Agent Orchestrator).", "https://github.com/awslabs/agent-squad"],
    ["pydantic-ai", "IND", "Agent SDK / framework", "Pydantic AI", "G", "P", 3, "GA", "Free, open source", "Type-safe Python agent framework from the Pydantic team: structured outputs, dependency injection, graphs, MCP client & server, A2A, durable execution via Temporal / DBOS, Logfire tracing.", "https://ai.pydantic.dev/"],
    ["haystack", "IND", "Agent SDK / framework", "Haystack", "G", "P", 1, "GA", "Free, open source; deepset enterprise platform paid", "Pipeline-based framework for RAG, search and agents with strong document-processing components.", "https://haystack.deepset.ai/"],
    ["dspy", "IND", "Agent SDK / framework", "DSPy", "G", "P", 1, "GA", "Free, open source", "Declarative 'programming, not prompting' framework that compiles and optimises prompts and few-shot examples against metrics.", "https://dspy.ai/"],
    ["agno", "IND", "Agent SDK / framework", "Agno", "G", "P", 1, "GA", "Free, open source; AgentOS cloud paid", "High-performance Python framework for agents and teams with memory, knowledge and a runtime (formerly Phidata).", "https://www.agno.com/"],
    ["smolagents", "IND", "Agent SDK / framework", "smolagents (Hugging Face)", "G", "P", 1, "GA", "Free, open source", "Minimal code-acting agents that write Python to call tools; good for open-weight models.", "https://huggingface.co/docs/smolagents"],
    ["mastra", "IND", "Agent SDK / framework", "Mastra", "G", "P", 3, "GA", "Free, open source; cloud paid", "TypeScript agent framework: agents, workflows, memory, RAG, evals, MCP client & server.", "https://mastra.ai/"],
    ["vercel-ai-sdk", "IND", "Agent SDK / framework", "Vercel AI SDK", "G", "P", 1, "GA", "Free, open source", "TypeScript toolkit for streaming chat UIs and tool-calling agents across model providers; MCP client.", "https://ai-sdk.dev/"],
    ["beeai", "IND", "Agent SDK / framework", "BeeAI Framework (Linux Foundation)", "G", "P", 1, "GA", "Free, open source (Python, TypeScript)", "IBM-originated framework for production multi-agent systems; Agent Communication Protocol merged into A2A.", "https://framework.beeai.dev/"],
    ["spring-ai", "IND", "Agent SDK / framework", "Spring AI / LangChain4j (Java)", "G", "P", 3, "GA", "Free, open source", "JVM agent frameworks for Spring and Quarkus estates: tool calling, RAG, MCP client & server starters.", "https://spring.io/projects/spring-ai"],
    ["letta", "IND", "Agent memory", "Letta (MemGPT)", "G", "P", 1, "GA", "Free, open source; cloud paid", "Stateful agents with self-editing long-term memory, served over an API.", "https://www.letta.com/"],
    ["mem0", "IND", "Agent memory", "Mem0 / Zep", "G", "P", 2, "GA", "Open source; managed plans", "Memory layers that extract and retrieve user and session facts for any framework (Mem0; Zep uses a temporal knowledge graph).", "https://mem0.ai/"],
    ["temporal", "IND", "Durable workflow engine", "Temporal", "N", "P", 0, "GA", "Open source; Temporal Cloud per action", "Durable execution for long-running agent workflows with retries, timers and human-in-the-loop; integrations for OpenAI Agents SDK and Pydantic AI.", "https://temporal.io/"],
    ["dify", "IND", "Low-code agent builder", "Dify", "G", "L", 3, "GA", "Open source (self-host); cloud plans", "Open-source LLM app and agent builder: visual workflows, RAG, plugins, MCP in and out.", "https://dify.ai/"],
    ["langflow", "IND", "Low-code agent builder", "Langflow", "G", "L", 3, "GA", "Open source; managed via IBM / DataStax", "Visual builder on top of LangChain components; every flow can be served as an MCP server.", "https://www.langflow.org/"],
    ["flowise", "IND", "Low-code agent builder", "Flowise", "G", "L", 1, "GA", "Open source; cloud plans", "Drag-and-drop agent and RAG builder (acquired by Workday in 2025).", "https://flowiseai.com/"],
    ["n8n", "IND", "Workflow & automation", "n8n", "H", "L", 3, "GA", "Fair-code (self-host); cloud per execution", "Workflow automation with AI agent nodes, 500+ integrations, MCP client & server triggers.", "https://n8n.io/"]
  ];
  NEW.forEach(function (r) {
    CAS.products[r[0]] = { id: r[0], pf: r[1], cat: r[2], name: r[3], ai: r[4], code: r[5], mcp: r[6], status: r[7], price: r[8], desc: r[9], url: r[10] };
  });

  var F = [
    // cloud-native open-source SDKs
    ["maf", "native", "Python, .NET", "MIT", "Graph workflows, group chat, handoff, magentic", 2, 2, "Thread & memory providers", "Checkpointed workflows", 1, "Azure / Microsoft estates; .NET teams; Foundry hosted agents", 1,
      { azure: "Foundry Agent Service hosted agents, Container Apps, Functions", aws: "Containers on AgentCore Runtime / ECS", gcp: "Cloud Run or Agent Engine (custom)" }],
    ["strands", "native", "Python, TypeScript", "Apache-2.0", "Agents-as-tools, swarm, graph, workflow", 2, 2, "Session managers; AgentCore Memory", "Via AgentCore Runtime (8-hour sessions)", 1, "AWS estates; model-driven agents with minimal scaffolding", 1,
      { azure: "Container Apps / Foundry hosted agents", aws: "AgentCore Runtime, Lambda, ECS/EKS", gcp: "Cloud Run" }],
    ["adk", "native", "Python, Java, Go, TypeScript", "Apache-2.0", "Sequential / parallel / loop workflow agents, LLM routing, agent-as-tool", 2, 2, "Session & memory services (Memory Bank)", "Via Agent Engine sessions", 1, "Google Cloud estates; Gemini; evaluation-driven teams", 1,
      { azure: "Container Apps", aws: "AgentCore Runtime", gcp: "Agent Engine, Cloud Run, GKE" }],
    ["genkit", "native", "TypeScript, Go, Python", "Apache-2.0", "Flows; basic multi-agent", 1, 0, "App-managed", "No", 1, "Firebase / web & mobile app teams adding AI features", 1.05],
    ["agent-squad", "native", "Python, TypeScript", "Apache-2.0", "Intent router across specialist agents", 0, 0, "Chat storage (DynamoDB)", "No", 0, "Routing conversations across many narrow agents on AWS", 1.1],
    ["semantic-kernel", "native", "C#, Python, Java", "MIT", "Agent group chat (moving to MAF)", 1, 1, "Memory connectors", "Process framework", 1, "Existing SK code bases (plan migration to MAF)", 1.1],
    ["m365-agents-sdk", "native", "C#, JavaScript, Python", "MIT", "Hosts any orchestrator", 1, 1, "Turn state", "No", 1, "Publishing a pro-code agent to Teams, M365 Copilot and other channels", 1,
      { azure: "Azure Bot Service + App Service / Container Apps", aws: "Any container host", gcp: "Any container host" }],
    // managed runtimes & builders
    ["foundry-agent", "managed", "Any (hosted containers), SDKs in Python / .NET / JS", "Commercial", "Connected agents, workflows, A2A", 2, 2, "Managed threads & memory", "Managed", 1, "Managed runtime with Entra Agent ID and Foundry guardrails", 0.9],
    ["agentcore", "managed", "Any framework (Strands, LangGraph, CrewAI, ADK…)", "Commercial", "Framework-defined; A2A", 2, 2, "AgentCore Memory", "Long-running sessions", 1, "Framework-agnostic managed runtime with gateway, identity and policy", 0.9],
    ["agent-engine", "managed", "ADK, LangGraph, LangChain, AG2, LlamaIndex, custom", "Commercial", "Framework-defined; A2A", 2, 2, "Sessions & Memory Bank", "Managed", 1, "Managed runtime on Gemini Enterprise Agent Platform", 0.9],
    ["copilot-studio", "managed", "No-code / low-code (YAML)", "Commercial", "Child & connected agents, A2A", 2, 2, "Conversation & Dataverse", "Agent flows", 1, "Business-led agents inside M365 and Power Platform", 0.6],
    ["bedrock-agents", "managed", "Console / API config", "Commercial", "Supervisor collaboration", 1, 0, "Managed memory", "No", 1, "Configuration-only agents on AWS", 0.75],
    ["gemini-enterprise", "managed", "No-code (Agent Designer)", "Commercial", "Agent gallery, A2A", 2, 2, "Managed", "No", 0, "Business-led agents for Google Workspace and connected apps", 0.6],
    // independent open source
    ["langgraph", "oss", "Python, TypeScript", "MIT", "Graph, supervisor, swarm", 2, 1, "Checkpointers & stores", "Checkpointed graphs; LangGraph Platform", 1, "Complex stateful control flow, human-in-the-loop, broad ecosystem", 1.1,
      { azure: "Foundry hosted agents / Container Apps", aws: "AgentCore Runtime", gcp: "Agent Engine template" }],
    ["crewai", "oss", "Python", "MIT", "Role-based crews and flows", 2, 1, "Short / long-term & entity memory", "Flows", 1, "Fast role-based multi-agent prototypes", 1.05],
    ["openai-agents-sdk", "oss", "Python, TypeScript", "MIT", "Handoffs, agents-as-tools", 2, 0, "Sessions", "Via Temporal integration", 1, "Lightweight agents with handoffs and guardrails; works with any chat-completions model", 1],
    ["claude-agent-sdk", "oss", "Python, TypeScript", "MIT", "Subagents", 2, 0, "File-system & compaction", "Long-running sessions", 1, "Autonomous coding, research and computer-use style agents with skills", 1,
      { azure: "Foundry (Claude models) + Container Apps", aws: "Bedrock + AgentCore Runtime", gcp: "Gemini Enterprise Agent Platform (Claude) + Cloud Run" }],
    ["llamaindex", "oss", "Python, TypeScript", "MIT", "Workflows, agent handoff", 2, 1, "Memory modules", "Event-driven workflows", 1, "Document-heavy agents and agentic RAG", 1.05],
    ["pydantic-ai", "oss", "Python", "MIT", "Agent delegation, graphs", 2, 2, "Message history", "Temporal / DBOS", 1, "Type-safe Python production agents", 1],
    ["haystack", "oss", "Python", "Apache-2.0", "Pipelines with agent components", 1, 0, "Pipeline state", "No", 1, "Search, RAG and document pipelines", 1.1],
    ["dspy", "oss", "Python", "MIT", "Composable modules", 1, 0, "App-managed", "No", 1, "Prompt optimisation against measurable metrics", 1.15],
    ["agno", "oss", "Python", "Apache-2.0", "Teams (route / coordinate / collaborate)", 2, 1, "Built-in memory & knowledge", "AgentOS", 1, "High-throughput Python agents and teams", 1.05],
    ["smolagents", "oss", "Python", "Apache-2.0", "Managed sub-agents", 1, 0, "App-managed", "No", 1, "Code-acting agents on open-weight models", 1.15],
    ["mastra", "oss", "TypeScript", "Apache-2.0 / Elastic", "Agent networks, workflows", 2, 1, "Built-in memory", "Suspend / resume workflows", 1, "TypeScript / Node teams", 1],
    ["vercel-ai-sdk", "oss", "TypeScript", "Apache-2.0", "Multi-step tool loops", 1, 0, "App-managed", "No", 1, "Streaming web chat UIs with tool calling", 1.05],
    ["beeai", "oss", "Python, TypeScript", "Apache-2.0", "Requirement agents, workflows", 2, 2, "Memory modules", "Serialisable state", 1, "Open-governance (Linux Foundation) multi-agent systems", 1.1],
    ["autogen", "oss", "Python", "MIT / Apache-2.0", "Conversational group chat", 1, 0, "App-managed", "No", 1, "Research and existing AutoGen code (prefer MAF on Azure)", 1.2],
    ["spring-ai", "oss", "Java, Kotlin", "Apache-2.0", "Agent patterns, tool calling", 2, 1, "Chat memory advisors", "Via Spring / Temporal", 1, "JVM enterprise estates", 1.05],
    // open-source low-code builders
    ["dify", "builder", "Visual + Python plugins", "Dify Open Source licence", "Workflow & agent nodes", 2, 0, "Conversation variables", "No", 1, "Self-hosted visual agent building", 0.75],
    ["langflow", "builder", "Visual + Python components", "MIT", "Multi-agent flows", 2, 0, "Message history", "No", 1, "Prototyping LangChain flows visually and serving them as MCP", 0.8],
    ["flowise", "builder", "Visual + JS", "Apache-2.0", "Agentflows", 1, 0, "Memory nodes", "No", 0, "Quick self-hosted chat and RAG agents", 0.8],
    ["n8n", "builder", "Visual + JS / Python code nodes", "Sustainable Use licence", "AI agent nodes calling sub-workflows", 2, 0, "Memory nodes", "Persisted executions", 0, "Automation-heavy agents across many SaaS apps", 0.8],
    // supporting layers
    ["a2a", "layer", "Protocol (any)", "Apache-2.0 (Linux Foundation)", "Agent-to-agent protocol", 1, 2, "—", "Long-running tasks", 0, "Cross-vendor agent interoperability (Agentforce, Joule, ServiceNow, Workday…)", 1],
    ["letta", "layer", "Python, TypeScript clients", "Apache-2.0", "Multi-agent shared memory", 1, 0, "Self-editing long-term memory", "Server-persisted", 0, "Agents that need durable personal memory", 1],
    ["mem0", "layer", "Python, TypeScript", "Apache-2.0", "—", 2, 0, "Extracted user & session memory", "—", 0, "Adding long-term memory to any framework", 1],
    ["temporal", "layer", "Go, Java, Python, TypeScript, .NET", "MIT", "Orchestrates any agents as activities", 0, 0, "Workflow state", "Durable execution", 1, "Long-running, retry-heavy, human-approval agent processes", 1]
  ];
  var HOST = {
    native: null,
    managed: null,
    oss: { azure: "Foundry hosted agents or Container Apps", aws: "AgentCore Runtime (framework-agnostic)", gcp: "Cloud Run or Agent Engine (custom template)" },
    builder: { azure: "Container Apps / AKS (self-host)", aws: "ECS / EKS (self-host)", gcp: "Cloud Run / GKE (self-host)" },
    layer: { azure: "Container Apps / managed service", aws: "ECS / managed service", gcp: "Cloud Run / managed service" }
  };
  CAS.fwTypes = { native: "Cloud-native OSS SDK", managed: "Managed runtime / builder", oss: "Independent open source", builder: "Open-source low-code builder", layer: "Protocol, memory & durability layer" };
  CAS.frameworks = {};
  CAS.fwOrder = [];
  F.forEach(function (r) {
    var p = CAS.products[r[0]];
    var home = p ? { AZ: "azure", M365: "azure", PP: "azure", AWS: "aws", GCP: "gcp" }[p.pf] || "" : "";
    CAS.frameworks[r[0]] = { id: r[0], type: r[1], lang: r[2], licence: r[3], multi: r[4], mcp: r[5], a2a: r[6], memory: r[7], durable: r[8], otel: r[9],
      bestFor: r[10], ef: r[11], host: r[12] || HOST[r[1]] || {}, home: home };
    CAS.fwOrder.push(r[0]);
  });
  /* Frameworks that can replace a pro-code stack's native agent SDK on the board and in estimates. */
  CAS.fwChoices = CAS.fwOrder.filter(function (id) { var t = CAS.frameworks[id].type; return t === "native" ? ["semantic-kernel", "m365-agents-sdk"].indexOf(id) < 0 : t === "oss"; });
})();
