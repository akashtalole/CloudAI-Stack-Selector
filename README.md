# CloudAI Stack Selector

A visual explorer for **AI forward-deployed engineers (FDEs)**. Pick an industry or business function, trace a use case,
and see how to build it on six implementation stacks, with an indicative **PoC → MVP → enterprise production** effort, timeline,
build cost, monthly run cost and ROI.

| Stack | Core services |
|---|---|
| Azure pro-code | Microsoft Foundry, Foundry Agent Service, Microsoft Agent Framework, Azure AI services, Fabric, APIM AI gateway |
| Microsoft low-code | Copilot Studio, Power Platform (Apps, Automate, AI Builder, Dataverse), Dynamics 365 & Business Central agents, M365 Copilot, Agent 365 |
| AWS pro-code | Bedrock, AgentCore, Strands Agents, Knowledge Bases, Bedrock Data Automation, Textract, Guardrails |
| AWS low-code | Amazon Quick Suite, Bedrock Agents & Flows, Amazon Connect |
| Google Cloud pro-code | Gemini Enterprise Agent Platform (formerly Vertex AI), ADK, Agent Engine, Document AI, BigQuery, Apigee |
| Google low-code | Gemini Enterprise (Agent Designer), Application Integration, AppSheet, Customer Engagement Suite |

## What's inside

- **34 domains, 133 use cases**: the 21 industries and 11 functions from [SFCORTEXAI](https://github.com/akashtalole/SFCORTEXAI), plus
  **PLM & Engineering** and **Software Engineering & Modernisation**.
- **235 products** across Azure, Microsoft 365, Power Platform, Dynamics 365/BC, AWS, Google Cloud, agentic IDEs (GitHub Copilot, Claude Code,
  Cursor, Kiro, Antigravity…), open protocols (MCP, A2A, Agent Skills, AG-UI) and independent AI/MCP gateways. Each product is tagged
  GenAI / classical / hybrid / non-AI, no-/low-/pro-code, and MCP support, with indicative pricing.
- **70 enterprise systems** (`systems.html`): upstream sources and downstream write-back targets such as Salesforce, Dynamics 365, ServiceNow, SAP S/4HANA, Oracle,
  Workday, Siemens Teamcenter / Polarion / Opcenter / Insights Hub / NX, PTC Windchill, Dassault 3DEXPERIENCE, Epic, Guidewire, Veeva, Snowflake, Databricks, Kafka,
  MuleSoft, Jira and GitHub. For each one you get prebuilt-connector coverage on all six stacks, the vendor's MCP server and A2A status, its native AI agents, interfaces,
  and the use cases that depend on it.
- **36 agentic frameworks** (`frameworks.html`): cloud-native SDKs (Microsoft Agent Framework, Strands Agents, ADK, Genkit…), managed runtimes,
  independent open source (LangGraph, CrewAI, OpenAI / Claude Agent SDKs, LlamaIndex, Pydantic AI, Haystack, DSPy, Agno, smolagents, Mastra, BeeAI, Spring AI…),
  open-source low-code builders (Dify, Langflow, Flowise, n8n), plus A2A, memory (Letta, Mem0 / Zep) and durable execution (Temporal). Compare them on MCP, A2A, memory, durability, OpenTelemetry and where they run on each cloud.
- **Board** (`board.html`): an SVG reference architecture with eight lanes (upstream systems → integrate → data & knowledge → AI services → agents → channels → downstream write-back → users),
  a trust-layer band (AI gateway, MCP gateway, identity, guardrails, observability, data security, agent control plane) and a build-toolchain band.
  Switch cloud and pro/low-code, or swap the agent framework on pro-code stacks. Trace a use case, and click any box for equivalents on other stacks or for a system's integration options. Export SVG, PNG, draw.io, JSON, a Markdown brief, or print.
- **Estimator** (`estimate.html`): adjust volumes, rates, model tier, seat assumptions and agent framework. You get a Gantt chart, a phase table, run-cost line items,
  an upstream / downstream integration table, a six-stack comparison, the bill of materials, and a Markdown or CSV export.
- **Enterprise diagrams** (`diagrams.html`): every use case on all six stacks (Azure, Microsoft low-code, AWS, AWS low-code, Google Cloud, Google low-code), rendered with
  [archify-azure](https://github.com/akashtalole/archify-azure), [archify-aws](https://github.com/akashtalole/archify-aws) and [archify-gcp](https://github.com/akashtalole/archify-gcp). Each diagram uses the official icons and shows a numbered request path,
  the trust layer and the upstream / write-back enterprise systems. Azure and AWS diagrams also have a **Cost** tab priced from the public price list; all have a **Well-Architected review** tab and a draw.io export.
  The board's use-case panel and the estimator link to the matching diagram and offer **Download spec**, **Copy agent prompt** and **Copy CLI**, so you can refine a diagram with the skill.
- **Catalog** (`catalog.html`) and **Compare** (`compare.html`): filter by vendor, AI type, build style and MCP, or compare capability × stack and category × vendor
  (for example classical vs GenAI IDP).

Every view keeps its state in the URL, so a link reproduces the exact board or estimate.

## How it works

Use cases list the **capabilities** they need (`site/js/data/domains.js`). Each stack maps every capability to products (`site/js/data/stacks.js`).
That one mapping drives the board, the bill of materials, the effort model and the run-cost model (`site/js/engine.js`). The estimator page
explains the heuristics in detail.

Source names in use cases are matched against the systems catalog (`site/js/data/systems.js`). Explicit write-back targets live in `CAS.downstream`.
Each named system adds integration effort for every phase: 0.5 / 2 / 4 person-days with a native connector on the stack, or 1.5 / 5 / 10 days for a custom API.
That figure is ×0.8 when the vendor ships an MCP server, and ×1.3 for write-back. Choosing a framework (`site/js/data/frameworks.js`) replaces the cloud's native agent SDK
and scales agent-lane effort by that framework's factor.

> Estimates are planning heuristics for early sizing and stack comparison, not quotes. Product names, availability and prices change often
> (late-2026 snapshot). Validate with vendor documentation and pricing calculators.

## Run locally

No build step: it is a static site.

```bash
python3 -m http.server 8000 --directory site
```

```bash
node scripts/validate.mjs
```

The validator checks that every capability, product and stack reference resolves, and that every estimate is finite.

## Extend

- **Add a use case**: append a row to the domain in `site/js/data/domains.js` (the format is documented at the top of the file).
- **Add a product**: append a row in `site/js/data/products.js`, then reference it from a stack mapping or a use case's `xp` industry add-ons.
- **Add an enterprise system**: append a row in `site/js/data/systems.js`. Its `match` regex places it on boards wherever a use-case source mentions it.
  To make it a write-back target, list it under the use case in `CAS.downstream`.
- **Add a framework**: append a row in `site/js/data/frameworks.js` (and a product row in its `NEW` list if it is not in the catalog yet).
- **Tune estimates**: capability effort (`e`, `lc`) and stack fit in `stacks.js`; unit prices in `CAS.pricing`; the formulas live in `engine.js`.

## Enterprise diagrams (archify)

The board is the fast whiteboard; archify produces the customer-ready deliverable. `site/js/archify.js` turns a use case's bill of materials, enterprise systems and
chosen agent framework into an archify spec. `scripts/build-archify.mjs` writes the specs and, with `--render`, renders them into `site/archify/` (git-ignored):

```bash
git clone --depth 1 https://github.com/akashtalole/archify-azure ../archify-azure
```

```bash
git clone --depth 1 https://github.com/akashtalole/archify-aws ../archify-aws
```

```bash
git clone --depth 1 https://github.com/akashtalole/archify-gcp ../archify-gcp
```

```bash
node scripts/build-archify.mjs --render --azure ../archify-azure --aws ../archify-aws --gcp ../archify-gcp
```

The first render downloads the official icon packages. The Pages workflow runs the same steps on every deploy. archify-gcp's Cost tab needs a Cloud Billing API key (`GOOGLE_API_KEY=… npm run prices:fetch` in its checkout), so the published Google Cloud diagrams have a Diagram and a Well-Architected tab only.
Archify's cost is a list-price estimate for the drawn services only, and its review is advisory: it reads the drawing, not deployed configuration.

## Publish

`.github/workflows/pages.yml` validates the data and deploys `site/` to GitHub Pages on every push to `main`.
One-time setup: **Settings → Pages → Source: GitHub Actions**.

## Disclaimer

Independent research tool, not affiliated with Microsoft, Amazon, Google or any other vendor named.
