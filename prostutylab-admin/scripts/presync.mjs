// Runs the root sync scripts when available (local dev). On Vercel the committed src/shared is used.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
const root = path.resolve(process.cwd(), "..");
for (const s of ["sync-shared.mjs", "sync-env.mjs"]) {
  const f = path.join(root, "scripts", s);
  if (s === "sync-env.mjs" && !fs.existsSync(path.join(root, ".env"))) continue;
  if (fs.existsSync(f)) spawnSync("node", [f], { stdio: "inherit" });
}
