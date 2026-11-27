// Applies pending SQL files from supabase/migrations in order (append-only).
// Tracks applied files in app_meta.migrations. Usage: node scripts/migrate.mjs
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./_env.mjs";
import { connect } from "./_pg.mjs";

const dir = path.join(ROOT, "supabase", "migrations");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const c = await connect();
await c.query("create schema if not exists app_meta");
await c.query("create table if not exists app_meta.migrations (name text primary key, applied_at timestamptz default now())");
const done = new Set((await c.query("select name from app_meta.migrations")).rows.map((r) => r.name));
for (const f of files) {
  if (done.has(f)) continue;
  const sql = fs.readFileSync(path.join(dir, f), "utf8");
  process.stdout.write(`applying ${f} ... `);
  try {
    await c.query("begin");
    await c.query(sql);
    await c.query("insert into app_meta.migrations(name) values ($1)", [f]);
    await c.query("commit");
    console.log("ok");
  } catch (e) {
    await c.query("rollback");
    console.log("FAILED");
    console.error(e.message, e.position ? `(position ${e.position})` : "");
    process.exitCode = 1;
    break;
  }
}
await c.end();
