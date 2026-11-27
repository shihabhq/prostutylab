// Connects the owner's SMTP, Bengali templates and redirect URLs to Supabase Auth via the Management API.
// Idempotent. Prints only WHICH settings were applied, never values.   Usage: node scripts/configure-auth.mjs [--dry-run]
import fs from "node:fs";
import path from "node:path";
import { ROOT, loadEnv } from "./_env.mjs";

const dry = process.argv.includes("--dry-run");
const env = loadEnv();
const ref = env.SUPABASE_PROJECT_REF;
const token = env.SUPABASE_ACCESS_TOKEN;
if (!ref || !token) { console.error("SUPABASE_PROJECT_REF / SUPABASE_ACCESS_TOKEN missing. See docs/SETUP_MANUAL_STEPS.md for the dashboard steps."); process.exit(2); }

const need = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"];
const missing = need.filter((k) => !env[k]);
if (missing.length) console.warn("SMTP variables missing (SMTP will not be configured):", missing.join(", "));

const site = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
const admin = env.NEXT_PUBLIC_ADMIN_URL.replace(/\/$/, "");
const paths = ["/auth/confirm", "/auth/callback", "/reset-password"];
const urls = [...new Set([
  ...paths.map((p) => site + p), ...paths.map((p) => admin + p),
  "http://localhost:3000/**", "http://localhost:3001/**",
  // the confirm endpoint with a query string (RedirectTo is used as a base URL in the templates)
  admin + "/auth/confirm", site + "/auth/confirm",
])];

const tpl = (n) => fs.readFileSync(path.join(ROOT, "supabase", "templates", `${n}.html`), "utf8");
const subjects = JSON.parse(fs.readFileSync(path.join(ROOT, "supabase", "templates", "subjects.json"), "utf8"));

const body = {
  site_url: site,
  uri_allow_list: urls.join(","),
  external_email_enabled: true,
  mailer_autoconfirm: false,
  password_min_length: 8,
  rate_limit_email_sent: 60,
  mailer_subjects_confirmation: subjects.confirmation,
  mailer_subjects_recovery: subjects.recovery,
  mailer_subjects_email_change: subjects.email_change,
  mailer_subjects_magic_link: subjects.magic_link,
  mailer_subjects_invite: subjects.invite,
  mailer_templates_confirmation_content: tpl("confirmation"),
  mailer_templates_recovery_content: tpl("recovery"),
  mailer_templates_email_change_content: tpl("email_change"),
  mailer_templates_magic_link_content: tpl("magic_link"),
  mailer_templates_invite_content: tpl("invite"),
  ...(missing.length ? {} : {
    smtp_host: env.SMTP_HOST, smtp_port: String(env.SMTP_PORT), smtp_user: env.SMTP_USER, smtp_pass: env.SMTP_PASS,
    smtp_admin_email: env.SMTP_FROM, smtp_sender_name: env.SMTP_SENDER_NAME || "ProstutyLab",
  }),
};

const api = `https://api.supabase.com/v1/projects/${ref}/config/auth`;
const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

console.log(dry ? "DRY RUN — would apply:" : "Applying:");
for (const k of Object.keys(body)) console.log("  -", k);
if (dry) process.exit(0);

const res = await fetch(api, { method: "PATCH", headers, body: JSON.stringify(body) });
if (!res.ok) {
  const t = await res.text();
  console.error(`Management API returned ${res.status}:`, t.slice(0, 300).replace(/sbp_[A-Za-z0-9]+/g, "[token]"));
  process.exit(1);
}
console.log("Auth configuration updated.");

// verify (read back non-secret flags)
const check = await fetch(api, { headers });
if (check.ok) {
  const cfg = await check.json();
  console.log("verify: smtp_host set:", !!cfg.smtp_host, "| autoconfirm:", cfg.mailer_autoconfirm, "| site_url matches:", cfg.site_url === site,
    "| templates in Bengali:", /[ঀ-৿]/.test(cfg.mailer_templates_confirmation_content || ""));
}
