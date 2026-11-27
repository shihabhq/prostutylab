import pg from "pg";
import { loadEnv } from "./_env.mjs";
export async function connect() {
  const env = loadEnv();
  const urls = [env.DIRECT_URL, env.SESSION_URL].filter(Boolean);
  let lastErr;
  for (const u of urls) {
    const c = new pg.Client({ connectionString: u, ssl: { rejectUnauthorized: false } });
    try { await c.connect(); return c; } catch (e) { lastErr = e; }
  }
  throw new Error("DB connection failed: " + (lastErr?.code || lastErr?.message));
}
