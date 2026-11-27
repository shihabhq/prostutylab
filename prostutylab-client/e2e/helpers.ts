import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Page } from "@playwright/test";

function env(): Record<string, string> {
  const out: Record<string, string> = {};
  const f = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(f)) for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m) out[m[1]] = m[2]; }
  return { ...out, ...(process.env as Record<string, string>) };
}

export function adminClient() {
  const e = env();
  return createClient(e.NEXT_PUBLIC_SUPABASE_URL, e.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
}

/** Creates a confirmed throw-away student (mail confirmation is covered by scripts/test-flows + manual SMTP check). */
export async function createStudent(label = "e2e") {
  const email = `pl-test-${label}-${crypto.randomBytes(4).toString("hex")}@example.test`;
  const password = crypto.randomBytes(10).toString("hex") + "Aa1";
  const { data, error } = await adminClient().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: "ই-টু-ই শিক্ষার্থী", phone: "01712345678" } });
  if (error) throw error;
  return { id: data.user.id, email, password };
}

export async function removeUser(id: string) {
  const sb = adminClient();
  await sb.from("attempts").delete().eq("user_id", id);
  await sb.from("purchase_requests").delete().eq("user_id", id);
  await sb.from("email_outbox").delete().like("to_email", "pl-test-%@example.test");
  await sb.auth.admin.deleteUser(id);
}

export async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("ইমেইল").fill(email);
  await page.getByLabel("পাসওয়ার্ড").fill(password);
  await page.getByRole("button", { name: "লগইন", exact: true }).click();
  await page.waitForURL("**/dashboard**");
}
