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
- **221 products** across Azure, Microsoft 365, Power Platform, Dynamics 365/BC, AWS, Google Cloud, agentic IDEs (GitHub Copilot, Claude Code,
  Cursor, Kiro, Antigravity…), open protocols (MCP, A2A, Agent Skills, AG-UI) and independent AI/MCP gateways. Each product is tagged
  GenAI / classical / hybrid / non-AI, no-/low-/pro-code, and MCP support, with indicative pricing.
- **Board** (`board.html`): an SVG reference architecture with seven lanes (sources → integrate → data & knowledge → AI services → agents → channels → users),
  a trust-layer band (AI gateway, MCP gateway, identity, guardrails, observability, data security, agent control plane) and a build-toolchain band.
  Switch cloud and pro/low-code, trace a use case, click any box for equivalents on other stacks. Export SVG, PNG, draw.io, JSON, a Markdown brief, or print.
- **Estimator** (`estimate.html`): adjust volumes, rates, model tier and seat assumptions. You get a Gantt chart, a phase table, run-cost line items,
  a six-stack comparison, the bill of materials, and a Markdown or CSV export.
- **Catalog** (`catalog.html`) and **Compare** (`compare.html`): filter by vendor, AI type, build style and MCP, or compare capability × stack and category × vendor
  (for example classical vs GenAI IDP).

Every view keeps its state in the URL, so a link reproduces the exact board or estimate.

## How it works

Use cases list the **capabilities** they need (`site/js/data/domains.js`). Each stack maps every capability to products (`site/js/data/stacks.js`).
That one mapping drives the board, the bill of materials, the effort model and the run-cost model (`site/js/engine.js`). The estimator page
explains the heuristics in detail.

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
- **Tune estimates**: capability effort (`e`, `lc`) and stack fit in `stacks.js`; unit prices in `CAS.pricing`; the formulas live in `engine.js`.

## Publish

`.github/workflows/pages.yml` validates the data and deploys `site/` to GitHub Pages on every push to `main`.
One-time setup: **Settings → Pages → Source: GitHub Actions**.

## Disclaimer

Independent research tool, not affiliated with Microsoft, Amazon, Google or any other vendor named.
