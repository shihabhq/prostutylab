// Writes each app's .env.local with only the variables it needs. Never prints values.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ROOT, loadEnv } from "./_env.mjs";

const env = loadEnv();
const rand = () => crypto.randomBytes(24).toString("hex");
const generated = [];
for (const k of ["REVALIDATE_SECRET", "CRON_SECRET"]) {
  if (!env[k]) {
    // keep stable across runs by reusing the value already in an app env file
    let existing;
    for (const app of ["prostutylab-client", "prostutylab-admin"]) {
      const f = path.join(ROOT, app, ".env.local");
      if (fs.existsSync(f)) {
        const m = fs.readFileSync(f, "utf8").match(new RegExp(`^${k}=(.+)$`, "m"));
        if (m) existing = m[1];
      }
    }
    env[k] = existing || rand();
    generated.push(k);
  }
}

const COMMON = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY",
  "SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM", "SMTP_SENDER_NAME",
  "NEXT_PUBLIC_SITE_URL", "REVALIDATE_SECRET"];
const APPS = {
  "prostutylab-client": [...COMMON, "NEXT_PUBLIC_ADMIN_WHATSAPP", "CRON_SECRET", "GOOGLE_SITE_VERIFICATION", "BING_SITE_VERIFICATION"],
  "prostutylab-admin": [...COMMON, "NEXT_PUBLIC_ADMIN_URL"],
};
for (const [app, keys] of Object.entries(APPS)) {
  const dir = path.join(ROOT, app);
  if (!fs.existsSync(dir)) continue;
  const lines = keys.filter((k) => env[k] !== undefined && env[k] !== "").map((k) => `${k}=${env[k]}`);
  fs.writeFileSync(path.join(dir, ".env.local"), lines.join("\n") + "\n");
  const missing = keys.filter((k) => !env[k] && !/VERIFICATION/.test(k));
  console.log(`${app}: wrote ${lines.length} variables` + (missing.length ? `; missing: ${missing.join(", ")}` : ""));
}
if (generated.length) console.log("generated locally (add to root .env and Vercel):", generated.join(", "));
