// Validates the explorer data: every product, capability and stack reference must resolve.
// Usage: node scripts/validate.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../site/js/", import.meta.url);
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["data/products.js", "data/stacks.js", "data/domains.js", "engine.js"]) {
  vm.runInContext(readFileSync(new URL(f, root), "utf8"), ctx, { filename: f });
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
    // the engine must produce finite numbers for every stack
    for (const sid of CAS.stackOrder) {
      const e = CAS.engine.estimate(u, sid, CAS.engine.defaults());
      const nums = [...e.phases.map((p) => p.days), ...e.phases.map((p) => p.cost), e.run.total];
      if (nums.some((n) => !Number.isFinite(n) || n < 0)) errors.push(`${u.id}@${sid}: non-finite estimate`);
    }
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
console.log(`OK: ${Object.keys(P).length} products, ${CAS.domains.length} domains, ${ucCount} use cases, ${CAS.stackOrder.length} stacks`);
