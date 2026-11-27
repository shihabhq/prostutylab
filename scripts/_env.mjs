import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export function loadEnv() {
  const env = {};
  const f = path.join(ROOT, ".env");
  if (fs.existsSync(f)) {
    for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_]\w*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  const e = { ...env };
  // name mapping (owner's names -> spec names)
  e.NEXT_PUBLIC_SUPABASE_URL ||= env.SUPABASE_URL;
  e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||= env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  e.SUPABASE_SECRET_KEY ||= env.SUPABASE_SERVICE_ROLE_KEY;
  e.DATABASE_URL ||= env.TRANSACTION_URL;
  e.SMTP_PASS ||= env.SMTP_PASSWORD;
  e.SMTP_SENDER_NAME ||= env.SMTP_FROM_NAME || "ProstutyLab";
  e.NEXT_PUBLIC_SITE_URL ||= "http://localhost:3000";
  e.NEXT_PUBLIC_ADMIN_URL ||= "http://localhost:3001";
  if (!e.SUPABASE_PROJECT_REF) {
    const m = (e.NEXT_PUBLIC_SUPABASE_URL || "").match(/https:\/\/([a-z0-9]+)\.supabase\.co/);
    if (m) e.SUPABASE_PROJECT_REF = m[1];
  }
  return e;
}
