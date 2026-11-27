// Shared helpers for DB-level security / flow tests. Creates throw-away users and removes them afterwards.
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "./_env.mjs";
import { connect } from "./_pg.mjs";

export const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const admin = createClient(url, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
export const anon = () => createClient(url, anonKey, { auth: { persistSession: false } });

let pass = 0, fail = 0;
export function check(name, ok, detail = "") {
  if (ok) { pass++; console.log(`  ✓ ${name}`); } else { fail++; console.log(`  ✗ ${name} ${detail}`); }
}
export const summary = () => { console.log(`\n${pass} passed, ${fail} failed`); return fail === 0; };

const created = [];
export async function makeUser(label, role = "student") {
  const email = `pl-test-${label}-${crypto.randomBytes(4).toString("hex")}@example.test`;
  const password = crypto.randomBytes(12).toString("hex") + "Aa1";
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: `Test ${label}`, phone: "01712345678" } });
  if (error) throw new Error("createUser: " + error.message);
  created.push(data.user.id);
  if (role !== "student") {
    const pg = await connect();
    await pg.query("update public.profiles set role=$2::public.user_role where id=$1", [data.user.id, role]);
    await pg.end();
  }
  const client = anon();
  const { error: e2 } = await client.auth.signInWithPassword({ email, password });
  if (e2) throw new Error("signIn: " + e2.message);
  return { id: data.user.id, email, client };
}

export async function cleanupUsers() {
  const pg = await connect();
  try {
    for (const id of created) {
      await pg.query("delete from public.attempts where user_id=$1", [id]);
      await pg.query("delete from public.enrollments where user_id=$1", [id]);
      await pg.query("delete from public.subscriptions where user_id=$1", [id]);
      await pg.query("delete from public.purchase_requests where user_id=$1", [id]);
      await pg.query("delete from public.payments where user_id=$1", [id]);
      await pg.query("delete from public.email_outbox where to_email like 'pl-test-%@example.test'");
      await pg.query("update public.audit_log set actor_id=null where actor_id=$1", [id]);
      await admin.auth.admin.deleteUser(id);
    }
  } finally { await pg.end(); }
}
