// Validates the explorer data: every product, capability and stack reference must resolve.
// Usage: node scripts/validate.mjs
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../site/js/", import.meta.url);
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["data/products.js", "data/stacks.js", "data/systems.js", "data/frameworks.js", "data/domains.js", "engine.js", "archify.js"]) {
  vm.runInContext(readFileSync(new URL(f, root), "utf8"), ctx, { filename: f });
}
// every page script must at least parse (the UI scripts are not executed here)
for (const f of readdirSync(root).filter((n) => n.endsWith(".js"))) {
  try { new vm.Script(readFileSync(new URL(f, root), "utf8"), { filename: f }); }
  catch (e) { console.error(`syntax error in site/js/${f}: ${e.message}`); process.exit(1); }
}
const CAS = ctx.window.CAS;
const errors = [];
const P = CAS.products;

for (const [sid, s] of Object.entries(CAS.stacks)) {
  for (const cap of Object.keys(CAS.caps)) {
    if (!s.map[cap] || !s.map[cap].length) errors.push(`stack ${sid}: no mapping for ${cap}`);
  }
  for (const [cap, ids] of Object.entries(s.map)) {
    if (!CAS.caps[cap]) errors.push(`stack ${sid}: unknown capability ${cap}`);
    for (const id of ids) if (!P[id]) errors.push(`stack ${sid}.${cap}: unknown product ${id}`);
  }
}
const seen = new Set();
let ucCount = 0;
for (const d of CAS.domains) {
  for (const u of d.ucs) {
    ucCount++;
    if (seen.has(u.id)) errors.push(`duplicate use-case id ${u.id}`);
    seen.add(u.id);
    for (const c of u.caps) {
      if (!CAS.caps[c]) errors.push(`${d.slug}/${u.id}: unknown capability ${c}`);
      else if (CAS.caps[c].lane === "gov" || CAS.caps[c].lane === "dev") errors.push(`${d.slug}/${u.id}: band capability ${c} listed explicitly`);
    }
    if (u.aut < 0 || u.aut > 3) errors.push(`${u.id}: autonomy out of range`);
    for (const lane of Object.values(u.xp)) for (const ids of Object.values(lane)) for (const id of ids)
      if (!P[id]) errors.push(`${u.id}: unknown xp product ${id}`);
    // the engine must produce finite numbers for every stack, with and without a framework swap
    for (const sid of CAS.stackOrder) {
      for (const fw of ["", "langgraph"]) {
        const e = CAS.engine.estimate(u, sid, { ...CAS.engine.defaults(), fw });
        const nums = [...e.phases.map((p) => p.days), ...e.phases.map((p) => p.cost), e.run.total];
        if (nums.some((n) => !Number.isFinite(n) || n < 0)) errors.push(`${u.id}@${sid}${fw ? "+" + fw : ""}: non-finite estimate`);
      }
    }
  }
}
// enterprise systems, downstream map and frameworks
const sysDirs = ["up", "down", "both"];
for (const [id, y] of Object.entries(CAS.systems)) {
  if (!P[id] || P[id].sys !== y) errors.push(`system ${id}: not registered as a product`);
  if (!sysDirs.includes(y.dir)) errors.push(`system ${id}: bad direction ${y.dir}`);
  if (!/^[APWG]*$/.test(y.conn)) errors.push(`system ${id}: bad connector flags ${y.conn}`);
  if (![0, 1, 2].includes(y.mcp)) errors.push(`system ${id}: bad mcp ${y.mcp}`);
  for (const k of Object.keys(y.notes)) if (!["azure", "mslc", "aws", "gcp"].includes(k)) errors.push(`system ${id}: unknown note key ${k}`);
}
for (const [uc, ids] of Object.entries(CAS.downstream)) {
  if (!seen.has(uc)) errors.push(`downstream: unknown use case ${uc}`);
  for (const id of ids) if (!CAS.systems[id]) errors.push(`downstream ${uc}: unknown system ${id}`);
}
for (const id of CAS.fwOrder) {
  const f = CAS.frameworks[id];
  if (!P[id]) errors.push(`framework ${id}: no product`);
  if (!CAS.fwTypes[f.type]) errors.push(`framework ${id}: unknown type ${f.type}`);
  if (!(f.ef > 0.3 && f.ef < 2)) errors.push(`framework ${id}: effort factor out of range`);
}
// archify specs: every use case on every supported stack yields a well-formed spec
for (const sid of CAS.stackOrder.filter((s) => CAS.archify.supported(s))) {
  for (const d of CAS.domains) for (const u of d.ucs) {
    const sp = CAS.archify.spec(d, u, sid, {}), ids = new Set();
    (function walk(n) { if (n.id) { if (ids.has(n.id)) errors.push(`archify ${sid}/${u.id}: duplicate id ${n.id}`); ids.add(n.id); }
      if (n.id && !n.children && !n.icon) errors.push(`archify ${sid}/${u.id}: node ${n.id} has no icon`);
      (n.children || []).forEach(walk); })(sp.root);
    for (const e of sp.edges) if (!ids.has(e.from) || !ids.has(e.to)) errors.push(`archify ${sid}/${u.id}: edge ${e.from}→${e.to} has a missing end`);
  }
}
for (const p of Object.values(P)) {
  if (!/^https:\/\//.test(p.url)) errors.push(`product ${p.id}: url must be https`);
  if (!CAS.platforms[p.pf]) errors.push(`product ${p.id}: unknown platform ${p.pf}`);
  if (!CAS.aiTypes[p.ai]) errors.push(`product ${p.id}: unknown ai type ${p.ai}`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`OK: ${Object.keys(P).length} products, ${Object.keys(CAS.systems).length} enterprise systems, ${CAS.fwOrder.length} frameworks, ${CAS.domains.length} domains, ${ucCount} use cases, ${CAS.stackOrder.length} stacks`);
