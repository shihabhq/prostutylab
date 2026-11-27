// Promotes an existing user to staff.   Usage: node scripts/make-admin.mjs <email> [moderator|admin|super_admin]
// Default role: super_admin. The person must have signed up first.
import { connect } from "./_pg.mjs";

const [email, roleArg] = process.argv.slice(2);
const role = roleArg ?? "super_admin";
if (!email || !["student", "moderator", "admin", "super_admin"].includes(role)) {
  console.error("Usage: node scripts/make-admin.mjs <email> [student|moderator|admin|super_admin]");
  process.exit(1);
}
const c = await connect();
try {
  const u = await c.query("select id from auth.users where lower(email) = lower($1)", [email]);
  if (!u.rows.length) { console.error("No user with that email. Ask them to sign up on the client first."); process.exit(1); }
  const id = u.rows[0].id;
  await c.query("update public.profiles set role = $2::public.user_role where id = $1", [id, role]);
  await c.query("insert into public.audit_log(actor_id, action, entity_type, entity_id, after) values (null, 'make_admin_script', 'profile', $1, $2)", [String(id), JSON.stringify({ role })]);
  console.log(`Role of ${email} is now ${role}.`);
} finally { await c.end(); }
