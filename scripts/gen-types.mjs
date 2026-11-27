// Generates shared/database.types.ts then syncs shared code into both apps.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT, loadEnv } from "./_env.mjs";

const env = loadEnv();
const ref = env.SUPABASE_PROJECT_REF;
if (!ref || !env.SUPABASE_ACCESS_TOKEN) {
  console.error("SUPABASE_PROJECT_REF / SUPABASE_ACCESS_TOKEN missing in .env");
  process.exit(1);
}
const r = spawnSync("npx", ["--yes", "supabase", "gen", "types", "typescript", "--project-id", ref, "--schema", "public"], {
  env: { ...process.env, SUPABASE_ACCESS_TOKEN: env.SUPABASE_ACCESS_TOKEN },
  encoding: "utf8",
  shell: true,
  maxBuffer: 64 * 1024 * 1024,
});
if (r.status !== 0 || !r.stdout.includes("export type Database")) {
  console.error("type generation failed:", (r.stderr || "").split("\n").slice(0, 5).join("\n"));
  process.exit(1);
}
fs.mkdirSync(path.join(ROOT, "shared"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "shared", "database.types.ts"), r.stdout);
console.log("wrote shared/database.types.ts");
spawnSync("node", [path.join(ROOT, "scripts", "sync-shared.mjs")], { stdio: "inherit" });
