// Copies /shared into prostutylab-client/src/shared and prostutylab-admin/src/shared.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./_env.mjs";

const HEADER = "// GENERATED FROM /shared. DO NOT EDIT HERE.\n";
const src = path.join(ROOT, "shared");
const SKIP_DIRS = new Set(["brand"]);

function walk(dir, rel = "") {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) && rel === "") continue;
      out.push(...walk(path.join(dir, e.name), path.join(rel, e.name)));
    } else out.push(path.join(rel, e.name));
  }
  return out;
}

for (const app of ["prostutylab-client", "prostutylab-admin"]) {
  const base = path.join(ROOT, app);
  if (!fs.existsSync(base)) continue;
  const dest = path.join(base, "src", "shared");
  fs.rmSync(dest, { recursive: true, force: true });
  for (const f of walk(src)) {
    const to = path.join(dest, f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const text = fs.readFileSync(path.join(src, f), "utf8");
    fs.writeFileSync(to, /\.(ts|tsx|mjs|js)$/.test(f) ? HEADER + text : text);
  }
  // brand assets -> public/brand
  const brand = path.join(src, "brand");
  if (fs.existsSync(brand)) {
    const bd = path.join(base, "public", "brand");
    fs.mkdirSync(bd, { recursive: true });
    for (const f of fs.readdirSync(brand)) fs.copyFileSync(path.join(brand, f), path.join(bd, f));
  }
  console.log("synced shared ->", app);
}
