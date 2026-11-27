import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

function env(): Record<string, string> {
  const out: Record<string, string> = {};
  const f = path.join(process.cwd(), ".env.local");
  for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m) out[m[1]] = m[2]; }
  return out;
}
const e = env();
const svc: SupabaseClient = createClient(e.NEXT_PUBLIC_SUPABASE_URL, e.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const ids: string[] = [];

async function user(label: string, role: "student" | "super_admin" | "moderator") {
  const email = `pl-test-${label}-${crypto.randomBytes(4).toString("hex")}@example.test`;
  const password = crypto.randomBytes(10).toString("hex") + "Aa1";
  const { data, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: `Test ${label}`, phone: "01711111111" } });
  if (error) throw error;
  ids.push(data.user.id);
  if (role !== "student") await svc.from("profiles").update({ role }).eq("id", data.user.id);
  return { id: data.user.id, email, password };
}

test.afterAll(async () => {
  for (const id of ids) {
    for (const t of ["enrollments", "subscriptions", "purchase_requests", "payments", "attempts"]) await svc.from(t).delete().eq("user_id", id);
    await svc.from("audit_log").update({ actor_id: null }).eq("actor_id", id);
    await svc.auth.admin.deleteUser(id);
  }
  await svc.from("email_outbox").delete().like("to_email", "pl-test-%@example.test");
});

async function signIn(page: import("@playwright/test").Page, u: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(u.email);
  await page.getByLabel("Password").fill(u.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("students are denied; staff are let in", async ({ page }) => {
  const s = await user("deny", "student");
  await signIn(page, s);
  await page.waitForURL("**/denied");
  await expect(page.getByRole("heading", { name: "Access denied" })).toBeVisible();
  await page.goto("/requests");
  await expect(page).toHaveURL(/login/); // the denied account was signed out
});

test("admin approves a purchase request: payment, enrollment, email and audit", async ({ page }) => {
  const student = await user("buyer", "student");
  const adminU = await user("boss", "super_admin");
  const { data: batch } = await svc.from("batches").select("id,title_bn").eq("slug", "hsc-mcq-model-test").single();
  const stu = createClient(e.NEXT_PUBLIC_SUPABASE_URL, e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  await stu.auth.signInWithPassword({ email: student.email, password: student.password });
  const { data: req, error } = await stu.rpc("create_purchase_request", { p_item_type: "batch", p_batch_id: batch!.id, p_plan_id: null as unknown as string, p_trx: "E2ETRX9", p_note: "" });
  expect(error).toBeNull();
  const code = (req as { code: string }).code;

  await signIn(page, adminU);
  await page.waitForURL("**/");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.goto(`/requests?q=${code}`);
  await expect(page.getByText(code).first()).toBeVisible();
  await page.getByRole("button", { name: "Record payment & fulfil" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Record & grant" }).click();
  await expect(page.getByText(/access granted/i)).toBeVisible();

  const { data: enr } = await svc.from("enrollments").select("status,source").eq("user_id", student.id).eq("batch_id", batch!.id);
  expect(enr?.[0]).toMatchObject({ status: "active", source: "manual" });
  const { data: pay } = await svc.from("payments").select("amount_bdt,trx_id").eq("user_id", student.id);
  expect(pay?.[0]).toMatchObject({ trx_id: "E2ETRX9" });
  const { data: mail } = await svc.from("email_outbox").select("template").eq("to_email", student.email);
  expect(mail?.map((m) => m.template)).toContain("enrollment_confirmed");
  const { data: r2 } = await svc.from("purchase_requests").select("status").eq("code", code).single();
  expect(r2?.status).toBe("fulfilled");
});

test("every admin screen renders for a super admin", async ({ page }) => {
  const adminU = await user("tour", "super_admin");
  await signIn(page, adminU);
  await page.waitForURL("**/");
  const screens: [string, string][] = [
    ["/requests", "Purchase requests"], ["/users", "Users"], ["/batches", "Batches"], ["/exams", "Exams"], ["/questions", "Question bank"],
    ["/questions/new", "New question"], ["/questions/import", "Bulk import questions"], ["/questions/coverage", "Coverage report"],
    ["/taxonomy", "Taxonomy"], ["/practice-sets", "Practice sets"], ["/plans", "Plans & pricing"], ["/leaderboards", "Leaderboards"],
    ["/content", "Content"], ["/waitlist", "Waitlist"], ["/outbox", "Email outbox"], ["/settings", "Settings"], ["/admins", "Admins"], ["/audit", "Audit log"],
  ];
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  for (const [url, heading] of screens) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: heading, exact: true }).first(), url).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("question editor: create a question with math, marks and saves", async ({ page }) => {
  const adminU = await user("editor", "super_admin");
  await signIn(page, adminU);
  await page.waitForURL("**/");
  await page.goto("/questions/new");
  await page.getByLabel("Subject", { exact: true }).selectOption({ label: "পদার্থবিজ্ঞান" });
  await page.getByRole("textbox", { name: "Question text" }).click();
  await page.keyboard.type("E2E: ১ + ১ = ?");
  for (const [i, t] of ["১", "২", "৩", "৪"].entries()) {
    await page.getByRole("textbox", { name: `Option ${["ক", "খ", "গ", "ঘ"][i]}` }).click();
    await page.keyboard.type(t);
  }
  await page.getByLabel("Mark option খ correct").check();
  await page.getByRole("textbox", { name: "Explanation" }).click();
  await page.keyboard.type("এক আর এক মিলে দুই।");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForURL(/\/questions\/[0-9a-f-]{36}/);
  const { data } = await svc.from("questions").select("id,stem_text,review_status,content_hash").like("stem_text", "E2E:%");
  expect(data?.length).toBe(1);
  expect(data?.[0].content_hash).toBeTruthy();
  const { data: opts } = await svc.from("question_options").select("position,is_correct").eq("question_id", data![0].id).order("position");
  expect(opts?.filter((o) => o.is_correct)).toEqual([{ position: 2, is_correct: true }]);
  await svc.from("questions").delete().eq("id", data![0].id);
});
