// Generates archify specs for every use case on the Azure, Microsoft low-code, AWS, AWS low-code, Google Cloud and Google low-code stacks,
// and (with --render) renders them with archify-azure / archify-aws / archify-gcp into site/archify/.
// Usage:
//   node scripts/build-archify.mjs                          # specs only → site/archify/specs/<stack>/<uc>.json
//   node scripts/build-archify.mjs --render --azure ../archify-azure --aws ../archify-aws --gcp ../archify-gcp [--only uc1,uc2] [--stacks azure,aws,gcp]
// Env: ARCHIFY_AZURE_DIR, ARCHIFY_AWS_DIR, ARCHIFY_GCP_DIR. Rendered output is git-ignored; CI builds it for GitHub Pages.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, dirname, relative } from "node:path";
import vm from "node:vm";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const flag = (k) => args.includes("--" + k);
const root = new URL("../site/", import.meta.url);
const OUT = resolve(new URL("archify/", root).pathname);
const dirs = { azure: opt("azure", process.env.ARCHIFY_AZURE_DIR), aws: opt("aws", process.env.ARCHIFY_AWS_DIR), gcp: opt("gcp", process.env.ARCHIFY_GCP_DIR) };

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["data/products.js", "data/stacks.js", "data/systems.js", "data/frameworks.js", "data/domains.js", "engine.js", "archify.js"])
  vm.runInContext(readFileSync(new URL("js/" + f, root), "utf8"), ctx, { filename: f });
const CAS = ctx.window.CAS, A = CAS.archify;

const stacks = (opt("stacks", "azure,mslc,aws,awslc,gcp,gcplc")).split(",").filter((s) => A.supported(s));
const only = opt("only", "") ? opt("only").split(",") : null;
const render = flag("render");
const manifest = { generated: new Date().toISOString().slice(0, 10), tools: {}, diagrams: {} };
let nSpec = 0, nOk = 0;
const fails = [];

for (const sid of stacks) {
  const cloud = A.tool(sid).name.replace("archify-", "");
  const dir = dirs[cloud];
  if (render && (!dir || !existsSync(resolve(dir, "bin", A.tool(sid).name + ".mjs")))) {
    console.error(`skip render for ${sid}: set --${cloud} or ARCHIFY_${cloud.toUpperCase()}_DIR to a ${A.tool(sid).name} checkout`);
  }
  const canRender = render && dir && existsSync(resolve(dir, "bin", A.tool(sid).name + ".mjs"));
  if (canRender) manifest.tools[cloud] = A.tool(sid).repo;
  mkdirSync(resolve(OUT, "specs", sid), { recursive: true });
  mkdirSync(resolve(OUT, sid), { recursive: true });
  for (const d of CAS.domains) for (const u of d.ucs) {
    if (only && !only.includes(u.id)) continue;
    const spec = A.spec(d, u, sid, {});
    const html = resolve(OUT, sid, u.id + ".html");
    spec.meta.output = relative(resolve(OUT, "specs", sid), html);
    const specPath = resolve(OUT, "specs", sid, u.id + ".json");
    writeFileSync(specPath, JSON.stringify(spec, null, 2));
    nSpec++;
    if (!canRender) continue;
    const bin = resolve(dir, "bin", A.tool(sid).name + ".mjs");
    const r = spawnSync(process.execPath, [bin, "render", specPath, "-o", html, "--drawio", "--json"].concat(flag("svg") ? ["--svg"] : []), { encoding: "utf8", cwd: dir, maxBuffer: 1 << 26 });
    let res = null;
    try { res = JSON.parse(r.stdout); } catch { /* not JSON */ }
    if (r.status === 0 || r.status === 2) {
      nOk++;
      // archify-gcp marks advisory gaps as "consider" items rather than risk findings: count them too
      let consider = null;
      if (cloud === "gcp") {
        const rv = spawnSync(process.execPath, [bin, "review", specPath, "--json"], { encoding: "utf8", cwd: dir, maxBuffer: 1 << 24 });
        try { consider = JSON.parse(rv.stdout).findings.filter((f) => f.status === "consider").length; } catch { /* not JSON */ }
      }
      (manifest.diagrams[sid] = manifest.diagrams[sid] || {})[u.id] = {
        html: `archify/${sid}/${u.id}.html`, drawio: `archify/${sid}/${u.id}.drawio`, spec: `archify/specs/${sid}/${u.id}.json`,
        nodes: res ? res.nodes : null, edges: res ? res.edges : null, warnings: res && res.warnings ? res.warnings.length : 0,
        cost: res && res.cost ? { usd: Math.round(res.cost.monthlyUsd), confidence: res.cost.confidence } : null,
        review: res && res.review ? { findings: res.review.findings, evidenced: res.review.evidenced, total: res.review.bps || res.review.recs || null, consider } : null
      };
    } else fails.push(`${sid}/${u.id}: exit ${r.status} ${(r.stderr || r.stdout || "").slice(0, 400)}`);
  }
}
writeFileSync(resolve(OUT, "manifest.json"), JSON.stringify(manifest, null, 1));
console.log(`specs: ${nSpec}` + (render ? ` · rendered: ${nOk}` : "") + ` → ${relative(process.cwd(), OUT)}`);
if (fails.length) { console.error(fails.join("\n")); process.exit(1); }
