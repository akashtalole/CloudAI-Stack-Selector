/* Enterprise systems: the upstream sources and downstream write-back targets that AI use cases integrate with.
 * Row: [id, name, vendor, category, direction, connectors, mcp, a2a, nativeAI, methods, match, url, notes]
 *   direction : up (read only) · down (write target) · both
 *   connectors: prebuilt connector available on A Azure (Logic Apps / Data Factory / Fabric) · P Power Platform ·
 *               W AWS (AppFlow / Glue / zero-ETL / Quick Suite) · G Google Cloud (Integration Connectors / Datastream / BigQuery)
 *   mcp       : 2 vendor MCP server · 1 community / preview MCP server · 0 none (wrap the API behind an MCP gateway)
 *   a2a       : 1 the vendor's own agents interoperate over A2A
 *   match     : regex (string) matched against use-case source text to place the system on boards
 *   notes     : optional { azure, mslc, aws, gcp } integration notes
 * If id is an existing product id (e.g. d365, bc, sharepoint) the product is reused instead of duplicated.
 * MCP / A2A status moves quickly: treat as a late-2026 snapshot and verify. */
(function () {
  var CAS = window.CAS = window.CAS || {};
  var S = [
  // ---- CRM, service & customer experience ----
  ["salesforce", "Salesforce (Sales / Service Cloud, Data Cloud)", "Salesforce", "CRM", "both", "APWG", 2, 1, "Agentforce agents; Data Cloud", "REST / Bulk / Pub-Sub API, Change Data Capture, Data Cloud zero-copy, hosted MCP servers, A2A", "salesforce", "https://www.salesforce.com/agentforce/",
    { azure: "Logic Apps & Fabric Data Factory Salesforce connectors", mslc: "Salesforce connector (premium); Copilot Studio Salesforce knowledge", aws: "AppFlow; Data Cloud zero-copy with Redshift; Quick Suite connector", gcp: "Integration Connectors; Data Cloud zero-copy with BigQuery" }],
  ["d365", null, "Microsoft", "CRM", "both", "APWG", 2, 1, "Dynamics 365 Copilot & agents", "Dataverse Web API, Dataverse MCP server, Fabric Link / Synapse Link, virtual tables, plug-ins & webhooks", "dynamics 365|\\bD365\\b|dataverse", null,
    { azure: "Dataverse connector, Fabric Link (no-copy to OneLake)", mslc: "Native: same Dataverse", aws: "AppFlow / custom connector over Web API", gcp: "Integration Connectors (Dynamics 365)" }],
  ["hubspot", "HubSpot", "HubSpot", "CRM", "both", "APWG", 2, 0, "Breeze agents", "REST API, webhooks, remote MCP server", "hubspot", "https://www.hubspot.com/"],
  ["zendesk", "Zendesk", "Zendesk", "Customer service", "both", "APWG", 1, 0, "Zendesk AI agents", "REST API, webhooks, Sunshine Conversations", "zendesk", "https://www.zendesk.com/"],
  ["servicenow", "ServiceNow (ITSM, CSM, HRSD)", "ServiceNow", "ITSM / ESM", "both", "APWG", 2, 1, "Now Assist AI agents, AI Agent Fabric", "Table / REST API, IntegrationHub spokes, MCP server, A2A", "servicenow", "https://www.servicenow.com/products/ai-agents.html"],
  ["genesys", "Genesys Cloud CX", "Genesys", "Contact centre platform", "both", "PW", 0, 0, "Genesys Cloud AI", "Platform API, EventBridge integration, AudioHook / Agent Copilot", "genesys", "https://www.genesys.com/"],
  ["nice-cxone", "NICE CXone", "NICE", "Contact centre platform", "both", "W", 0, 0, "CXone Mpower agents", "APIs, Bot SDK, real-time audio streaming", "cxone", "https://www.nice.com/"],
  ["twilio", "Twilio", "Twilio", "Communications", "down", "APWG", 1, 0, "", "REST API, webhooks, ConversationRelay for voice agents", "twilio", "https://www.twilio.com/"],
  ["adobe-aep", "Adobe Experience Platform & AEM", "Adobe", "Marketing & content", "both", "AWG", 0, 0, "Adobe AI agents (Agent Orchestrator)", "APIs, Experience Platform sources/destinations", "adobe|\\bDAM\\b", "https://business.adobe.com/products/experience-platform/"],
  ["shopify", "Shopify", "Shopify", "Commerce", "both", "APWG", 2, 0, "Sidekick", "Admin / Storefront GraphQL, webhooks, Storefront & Dev MCP servers", "shopify|order management", "https://www.shopify.com/"],
  // ---- ERP, finance, procurement, HCM ----
  ["sap-s4", "SAP S/4HANA & SAP BTP", "SAP", "ERP", "both", "APWG", 1, 1, "Joule agents; SAP Business Data Cloud", "OData / BAPI / IDoc, SAP Datasphere & Business Data Cloud, CDC (SLT), Integration Suite, MCP via BTP, A2A", "S\\/4|\\bSAP\\b(?! SuccessFactors| Ariba| Concur)", "https://www.sap.com/products/erp/s4hana.html",
    { azure: "Logic Apps SAP connector; Fabric SAP connectors / Datasphere mirroring; SAP on Azure", mslc: "SAP ERP connector (premium) and on-premises data gateway", aws: "AppFlow SAP OData; AWS SDK for SAP ABAP; Glue", gcp: "BigQuery Connector for SAP; Cortex Framework; Integration Connectors" }],
  ["oracle-erp", "Oracle Fusion Cloud ERP / E-Business Suite", "Oracle", "ERP", "both", "APWG", 1, 0, "Oracle Fusion AI agents", "REST APIs, BICC extracts, Oracle Database@Azure / @AWS / @Google Cloud", "oracle(?! health)", "https://www.oracle.com/erp/"],
  ["bc", null, "Microsoft", "ERP", "both", "APWG", 2, 0, "Sales Order & Payables agents", "OData / API pages, Business Central MCP server, webhooks", "business central", null],
  ["netsuite", "Oracle NetSuite", "Oracle", "ERP", "both", "APW", 1, 0, "NetSuite AI", "SuiteTalk REST / SOAP, SuiteScript, MCP (verify)", "netsuite", "https://www.netsuite.com/"],
  ["infor", "Infor CloudSuite", "Infor", "ERP", "both", "W", 0, 0, "Infor GenAI agents", "ION API, Data Lake", "\\binfor\\b", "https://www.infor.com/"],
  ["coupa", "Coupa", "Coupa", "Procurement", "both", "APWG", 0, 0, "Coupa Navi agents", "REST API, CSV/SFTP integrations", "coupa", "https://www.coupa.com/"],
  ["ariba", "SAP Ariba", "SAP", "Procurement", "both", "APWG", 0, 0, "Joule", "Ariba APIs, cXML, SAP Integration Suite", "ariba", "https://www.sap.com/products/spend-management.html"],
  ["workday", "Workday HCM & Financials", "Workday", "HCM", "both", "APWG", 1, 1, "Workday Illuminate agents, Agent System of Record", "REST / SOAP, RaaS reports, Workday Extend, events", "workday", "https://www.workday.com/"],
  ["successfactors", "SAP SuccessFactors", "SAP", "HCM", "both", "APWG", 0, 0, "Joule", "OData API, Integration Center", "successfactors", "https://www.sap.com/products/hcm.html"],
  // ---- Financial services & insurance ----
  ["ncino", "nCino", "nCino", "Loan origination", "both", "APWG", 0, 0, "nCino Banking Advisor", "Salesforce platform APIs", "ncino", "https://www.ncino.com/"],
  ["core-banking", "Core banking (Temenos / FIS / Fiserv)", "Various", "Core banking", "both", "AWG", 0, 0, "", "Vendor APIs, CDC to event streams, batch extracts", "core banking|temenos|fiserv|\\bFIS\\b", "https://www.temenos.com/"],
  ["actimize", "NICE Actimize / SAS AML", "NICE / SAS", "Financial crime", "up", "", 0, 0, "Vendor ML scoring", "Alert APIs, database extracts", "actimize|\\bSAS\\b", "https://www.niceactimize.com/"],
  ["market-data", "Market data (Bloomberg / LSEG)", "Bloomberg / LSEG", "Market & reference data", "up", "AWG", 1, 0, "", "Data License / feeds, Snowflake & cloud marketplace shares, MCP (LSEG)", "market data|bloomberg|lseg", "https://www.lseg.com/"],
  ["edgar", "SEC EDGAR", "SEC", "Public filings", "up", "", 1, 0, "", "Public REST & bulk files (community MCP servers)", "edgar", "https://www.sec.gov/edgar"],
  ["guidewire", "Guidewire (PolicyCenter, ClaimCenter, BillingCenter)", "Guidewire", "Core insurance", "both", "W", 0, 0, "Guidewire AI", "Cloud API, App Events, Integration Gateway, Guidewire Data Platform", "guidewire", "https://www.guidewire.com/",
    { aws: "Guidewire Cloud runs on AWS; App Events to EventBridge", azure: "Cloud API via APIM / Logic Apps custom connector", gcp: "Cloud API via Apigee / Integration Connectors custom", mslc: "Custom connector over Cloud API" }],
  ["duck-creek", "Duck Creek", "Duck Creek", "Core insurance", "both", "A", 0, 0, "", "REST APIs, Duck Creek on Azure", "duck creek", "https://www.duckcreek.com/"],
  // ---- Healthcare & life sciences ----
  ["epic", "Epic EHR", "Epic", "EHR", "both", "AWG", 0, 0, "Epic AI (Art, Emmie, Penny)", "FHIR R4 APIs, HL7v2, CDS Hooks, SMART on FHIR, Cosmos / Caboodle extracts", "~\\bEpic\\b", "https://fhir.epic.com/",
    { azure: "Azure Health Data Services FHIR; Epic on Azure; Dragon Copilot integration", mslc: "FHIR via custom connector", aws: "HealthLake FHIR; Epic on AWS", gcp: "Cloud Healthcare API FHIR" }],
  ["oracle-health", "Oracle Health (Cerner)", "Oracle", "EHR", "both", "AWG", 0, 0, "Oracle Health Clinical AI Agent", "FHIR R4 (Millennium), HL7v2", "oracle health|cerner", "https://www.oracle.com/health/"],
  ["veeva", "Veeva Vault (Safety, Clinical, RIM)", "Veeva", "Life-sciences suite", "both", "AWG", 0, 0, "Veeva AI agents", "Vault REST API, Direct Data API", "veeva", "https://www.veeva.com/"],
  ["argus", "Oracle Argus / ArisGlobal LifeSphere", "Oracle / ArisGlobal", "Pharmacovigilance", "both", "", 0, 0, "Vendor AI intake", "E2B(R3) XML, APIs", "argus|arisg", "https://www.oracle.com/life-sciences/"],
  ["clinicaltrials", "ClinicalTrials.gov", "NIH / NLM", "Public registry", "up", "", 1, 0, "", "Public REST API v2 (community MCP servers)", "clinicaltrials", "https://clinicaltrials.gov/data-api/api"],
  // ---- PLM, engineering & manufacturing ----
  ["teamcenter", "Siemens Teamcenter (incl. Teamcenter X)", "Siemens", "PLM", "both", "", 0, 0, "Teamcenter Copilot / Siemens Industrial Copilot", "Teamcenter REST & SOA services, Active Integration Gateway (T4S for SAP, T4EA), PLMXML / JT exports, Teamcenter app for Microsoft Teams", "teamcenter", "https://plm.sw.siemens.com/en-US/teamcenter/",
    { azure: "Custom connector over Teamcenter REST behind APIM (expose as MCP); Siemens Industrial Copilot runs on Azure OpenAI", mslc: "Power Platform custom connector over Teamcenter REST; Teamcenter app in Teams", aws: "Teamcenter X SaaS on AWS; REST via API Gateway / AgentCore Gateway as MCP tools", gcp: "Teamcenter REST via Apigee (API → MCP) or Integration Connectors custom" }],
  ["polarion", "Siemens Polarion ALM", "Siemens", "ALM & requirements", "both", "", 0, 0, "", "REST API, ReqIF export, OSLC", "polarion", "https://polarion.plm.automation.siemens.com/"],
  ["opcenter", "Siemens Opcenter (MES)", "Siemens", "MES", "both", "", 0, 0, "", "Opcenter APIs, OPC UA, ISA-95 messages", "opcenter", "https://plm.sw.siemens.com/en-US/opcenter/"],
  ["insights-hub", "Siemens Insights Hub & Industrial Edge", "Siemens", "Industrial IoT", "up", "AW", 0, 0, "Siemens Industrial Copilot", "Insights Hub APIs, Industrial Edge apps, MQTT / OPC UA to cloud IoT", "insights hub|mindsphere|industrial edge", "https://www.siemens.com/global/en/products/software/insights-hub.html"],
  ["siemens-cad", "Siemens NX / Solid Edge", "Siemens", "CAD", "up", "", 0, 0, "NX AI assistants", "NX Open API, JT / STEP exports via Teamcenter", "\\bNX\\b|solid edge", "https://plm.sw.siemens.com/en-US/nx/"],
  ["windchill", "PTC Windchill (+ Creo, Codebeamer)", "PTC", "PLM", "both", "", 0, 0, "Windchill AI assistants", "Windchill REST (OData), Codebeamer REST, ThingWorx / Kepware for OT", "windchill|creo|codebeamer", "https://www.ptc.com/en/products/windchill"],
  ["3dexperience", "Dassault Systèmes 3DEXPERIENCE (ENOVIA, CATIA)", "Dassault Systèmes", "PLM", "both", "", 0, 0, "3DEXPERIENCE virtual companions", "3DEXPERIENCE REST web services, CATIA automation", "3dexperience|enovia|catia", "https://www.3ds.com/3dexperience"],
  ["aras", "Aras Innovator", "Aras", "PLM", "both", "", 0, 0, "", "REST (OData) API", "\\baras\\b", "https://www.aras.com/"],
  ["doors", "IBM Engineering DOORS Next", "IBM", "ALM & requirements", "both", "", 0, 0, "IBM Engineering AI Hub", "OSLC, ReqIF, REST", "doors", "https://www.ibm.com/products/requirements-management"],
  ["jama", "Jama Connect", "Jama Software", "ALM & requirements", "both", "", 0, 0, "Jama Connect Advisor", "REST API", "\\bjama\\b", "https://www.jamasoftware.com/"],
  ["maximo", "IBM Maximo", "IBM", "EAM / CMMS", "both", "AG", 0, 0, "Maximo AI assistant", "Maximo REST / OSLC APIs, MIF", "maximo", "https://www.ibm.com/products/maximo"],
  ["aveva-pi", "AVEVA PI System (historian)", "AVEVA", "Industrial data", "up", "AW", 0, 0, "AVEVA industrial AI assistant", "PI Web API, PI adapters, AVEVA CONNECT data services", "\\bPI\\)|historian|aveva", "https://www.aveva.com/en/products/aveva-pi-system/"],
  ["blue-yonder", "Blue Yonder", "Blue Yonder", "Supply-chain planning", "both", "A", 0, 0, "Blue Yonder AI agents", "APIs, Snowflake data sharing", "blue yonder", "https://blueyonder.com/"],
  ["kinaxis", "Kinaxis Maestro", "Kinaxis", "Supply-chain planning", "both", "", 0, 0, "Maestro agents", "APIs, data integration", "kinaxis", "https://www.kinaxis.com/"],
  ["manhattan", "Manhattan Active WM / TM", "Manhattan Associates", "WMS / TMS", "both", "", 0, 0, "Manhattan agentic AI", "REST APIs, events", "manhattan", "https://www.manh.com/"],
  ["procore", "Procore", "Procore", "Construction management", "both", "PW", 0, 0, "Procore Helix agents", "REST API, webhooks", "procore", "https://www.procore.com/"],
  ["autodesk", "Autodesk Construction Cloud & Platform Services", "Autodesk", "Design & construction", "both", "", 1, 0, "Autodesk Assistant", "Autodesk Platform Services APIs, MCP servers (verify)", "autodesk|\\bACC\\b", "https://aps.autodesk.com/"],
  ["yardi", "Yardi Voyager", "Yardi", "Property management", "both", "", 0, 0, "Yardi Virtuoso", "Yardi APIs / interfaces", "yardi", "https://www.yardi.com/"],
  ["lms", "Canvas / Moodle LMS", "Instructure / Moodle", "Learning management", "both", "PG", 0, 0, "", "REST APIs, LTI 1.3", "canvas|moodle", "https://www.instructure.com/canvas"],
  ["gds", "Amadeus / Sabre (GDS & PSS)", "Amadeus / Sabre", "Travel distribution", "both", "", 0, 0, "", "NDC / REST APIs", "\\bGDS\\b|amadeus|sabre|passenger service", "https://developers.amadeus.com/"],
  // ---- Data platforms & integration ----
  ["snowflake", "Snowflake", "Snowflake", "Data platform", "both", "APWG", 2, 0, "Cortex Agents & Snowflake Intelligence", "Iceberg / zero-copy sharing, Fabric mirroring, Openflow, Snowflake managed MCP server", "snowflake", "https://www.snowflake.com/",
    { azure: "Fabric mirroring for Snowflake; Power BI connector", mslc: "Snowflake connector; Fabric shortcut", aws: "Runs on AWS; Bedrock & Quick Suite connectors", gcp: "Runs on Google Cloud; BigQuery Omni / Iceberg interop" }],
  ["databricks", "Databricks", "Databricks", "Data platform", "both", "APWG", 2, 0, "Agent Bricks & Genie", "Delta Sharing, Unity Catalog, Fabric mirroring, Databricks managed MCP servers", "databricks", "https://www.databricks.com/",
    { azure: "Azure Databricks first-party; Fabric mirroring of Unity Catalog", mslc: "Azure Databricks connector", aws: "Databricks on AWS", gcp: "Databricks on Google Cloud" }],
  ["teradata", "Teradata VantageCloud", "Teradata", "Data platform", "both", "AWG", 1, 0, "Teradata AI agents", "JDBC/ODBC, QueryGrid, Teradata MCP server", "teradata", "https://www.teradata.com/"],
  ["confluent", "Confluent / Apache Kafka", "Confluent", "Event streaming", "both", "APWG", 2, 0, "Confluent streaming agents", "Kafka topics, connectors, Tableflow (Iceberg), Confluent MCP server", "kafka|confluent", "https://www.confluent.io/"],
  ["mulesoft", "MuleSoft Anypoint", "Salesforce", "iPaaS / API management", "both", "APWG", 2, 1, "MuleSoft Agent Fabric", "APIs → MCP servers, A2A support, Anypoint Exchange", "mulesoft", "https://www.mulesoft.com/"],
  ["boomi", "Boomi", "Boomi", "iPaaS", "both", "APWG", 2, 0, "Boomi Agentstudio", "Integration processes, API management, MCP", "boomi", "https://boomi.com/"],
  ["informatica", "Informatica IDMC (MDM & data integration)", "Informatica (Salesforce)", "Data integration & MDM", "both", "APWG", 1, 0, "CLAIRE agents", "Cloud data integration, MDM APIs, MCP (verify)", "informatica|\\bMDM\\b|item master", "https://www.informatica.com/"],
  ["legacy-etl", "Legacy ETL (SSIS / Informatica PowerCenter / DataStage)", "Various", "Legacy data integration", "up", "", 0, 0, "", "Package exports, repository metadata, SQL", "ssis|powercenter|datastage|legacy etl", "https://learn.microsoft.com/sql/integration-services/sql-server-integration-services"],
  // ---- Collaboration, content, engineering & security ----
  ["exchange", "Exchange Online / Outlook (Microsoft Graph)", "Microsoft", "Email & calendar", "both", "APWG", 2, 0, "Microsoft 365 Copilot", "Microsoft Graph mail / calendar APIs, change notifications, Work IQ MCP", "email|mailbox|calendar|inbox", "https://learn.microsoft.com/graph/outlook-mail-concept-overview"],
  ["sharepoint", null, "Microsoft", "Content & documents", "both", "APWG", 2, 0, "SharePoint Knowledge Agent", "Graph / SharePoint REST, Copilot connectors, SharePoint MCP", "sharepoint|document librar", null],
  ["jira", "Atlassian Jira & Confluence", "Atlassian", "Work management & wiki", "both", "APWG", 2, 0, "Rovo agents", "REST APIs, webhooks, Atlassian remote MCP server", "jira|confluence|atlassian", "https://www.atlassian.com/software/rovo"],
  ["github", "GitHub / GitLab", "GitHub / GitLab", "Source control & CI", "both", "APWG", 2, 0, "Copilot / GitLab Duo agents", "REST / GraphQL, webhooks, GitHub MCP server, Actions", "github|gitlab|code repositor|pull request", "https://github.com/github/github-mcp-server"],
  ["slack", "Slack", "Salesforce", "Collaboration", "both", "APWG", 2, 0, "Slackbot & Agentforce in Slack", "Web API, Events API, Slack MCP server", "slack", "https://slack.com/"],
  ["box", "Box", "Box", "Content & documents", "both", "APWG", 2, 0, "Box AI agents", "REST API, Box MCP server", "~\\bBox\\b", "https://www.box.com/"],
  ["opentext", "OpenText Content Management / Documentum", "OpenText", "Enterprise content (ECM)", "both", "AG", 1, 0, "OpenText Aviator", "REST APIs, CMIS", "opentext|documentum|records repositor", "https://www.opentext.com/"],
  ["okta", "Okta", "Okta", "Identity", "both", "APWG", 1, 0, "Okta for AI agents (Cross App Access)", "SCIM, OAuth / OIDC, Management API", "okta|\\bIAM\\b", "https://www.okta.com/"],
  ["splunk", "Splunk", "Cisco", "SIEM & observability", "up", "APWG", 2, 0, "Splunk AI Assistant", "Search API, HEC, Splunk MCP server", "splunk|\\bSIEM\\b", "https://www.splunk.com/"],
  ["crowdstrike", "CrowdStrike Falcon", "CrowdStrike", "EDR / XDR", "both", "AWG", 1, 0, "Charlotte AI", "Falcon APIs, Falcon MCP server (verify)", "crowdstrike|\\bEDR\\b", "https://www.crowdstrike.com/"],
  ["backstage", "Backstage developer portal", "Spotify / CNCF", "Developer portal", "both", "", 1, 0, "", "Catalog & scaffolder APIs, MCP actions (verify)", "backstage", "https://backstage.io/"]
  ];

  /* Explicit downstream write-back targets for use cases whose actions land in a specific system. */
  CAS.downstream = {
    "aml-copilot": ["actimize"], "loan-origination": ["ncino"], "wealth-advisor": ["salesforce", "d365"],
    "fnol-claims": ["guidewire"], "underwriting-submission": ["guidewire"], "policy-servicing": ["guidewire"],
    "ambient-notes": ["epic"], "prior-auth": ["epic"], "pv-case": ["argus"], "rcm-coding": ["epic"],
    "maintenance-copilot": ["maximo", "sap-s4"], "supplier-docs": ["sap-s4"], "eng-change": ["teamcenter", "windchill", "jira"],
    "requirements-trace": ["polarion", "jama", "doors"], "bom-reconcile": ["teamcenter", "sap-s4"], "materials-compliance": ["teamcenter"],
    "warranty-feedback": ["teamcenter", "jira"], "network-ops": ["servicenow"], "support-deflection": ["zendesk", "jira"],
    "ap-automation": ["sap-s4", "d365", "bc"], "collections": ["sap-s4", "d365"], "hr-helpdesk": ["servicenow", "workday"],
    "recruiting": ["workday", "exchange"], "onboarding": ["workday", "servicenow", "okta"], "sales-agent": ["salesforce", "d365"],
    "lead-qualification": ["salesforce", "d365", "hubspot"], "case-management": ["d365", "salesforce", "servicenow"],
    "it-helpdesk": ["servicenow", "jira", "okta"], "soc-triage": ["servicenow"], "sre-agent": ["servicenow", "github"],
    "access-review": ["okta"], "supplier-comms": ["sap-s4", "d365"], "intake-to-po": ["coupa", "ariba"],
    "self-healing-pipelines": ["github", "jira"], "etl-migration": ["github"], "app-modernization": ["github"],
    "test-automation": ["github", "jira"], "code-review": ["github"], "platform-agent": ["github", "backstage"],
    "construction-rfi": ["procore", "autodesk"], "tenant-service": ["yardi"], "time-billing": ["d365"], "commission-recon": ["sap-s4"],
    "contracting": ["salesforce"], "case-mgmt": ["salesforce"], "admissions": ["lms"], "student-services": ["lms"],
    "dealer-copilot": ["salesforce"], "care-agent": ["salesforce", "d365"], "field-dispatch": ["d365", "servicenow"],
    "billing-inquiry": ["sap-s4"], "omnichannel-agent": ["salesforce", "d365", "zendesk"], "agent-assist": ["salesforce", "d365"],
    "benefits-casework": ["salesforce", "servicenow"], "player-support": ["zendesk"], "customer-tracking": ["salesforce"], "disruption": ["gds"], "trip-agent": ["gds"], "shopping-assistant": ["shopify"]
  };

  CAS.platforms = CAS.platforms || {};
  CAS.platforms.SYS = { name: "Enterprise systems", color: "#0e7490" };
  CAS.connLabels = { A: "Azure", P: "Power Platform", W: "AWS", G: "Google Cloud" };
  CAS.systems = {};
  S.forEach(function (r) {
    var sys = { id: r[0], vendor: r[2], cat: r[3], dir: r[4], conn: r[5], mcp: r[6], a2a: r[7], agent: r[8], methods: r[9],
                re: r[10][0] === "~" ? new RegExp(r[10].slice(1)) : new RegExp(r[10], "i"), notes: r[12] || {} };
    var existing = CAS.products[r[0]];
    if (existing) { sys.name = existing.name; existing.sys = sys; }
    else {
      sys.name = r[1];
      CAS.products[r[0]] = { id: r[0], pf: "SYS", cat: r[3], name: r[1], ai: r[8] ? "G" : "N", code: "", mcp: r[6] ? 2 : 0, status: "GA",
        price: "Existing customer licence assumed", desc: r[3] + " by " + r[2] + ". " + (r[8] ? "Native AI: " + r[8] + ". " : "") + "Integration: " + r[9] + ".", url: r[11], sys: sys };
    }
    CAS.systems[r[0]] = sys;
  });
})();
