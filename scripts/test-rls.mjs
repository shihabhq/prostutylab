// Security checks (CLAUDE.md section 8): signs in as a student and confirms answers, explanations,
// other users' data and WhatsApp links are not reachable. Usage: node scripts/test-rls.mjs
import { admin, anon, check, cleanupUsers, makeUser, summary } from "./_testkit.mjs";
import { connect } from "./_pg.mjs";

const pg = await connect();
let ok = false;
try {
  console.log("Anonymous visitor");
  const a = anon();
  let r = await a.from("questions").select("id").limit(5);
  check("cannot read questions table", !r.data?.length);
  r = await a.from("question_options").select("id,is_correct").limit(5);
  check("cannot read question_options (correct answers)", !r.data?.length);
  r = await a.from("batches").select("id").limit(5);
  check("cannot read base batches table", !r.data?.length);
  r = await a.from("public_batches").select("*").limit(1);
  check("can read public_batches view", !!r.data?.length);
  check("public_batches has no whatsapp_community_url column", r.data?.[0] && !("whatsapp_community_url" in r.data[0]));
  r = await a.from("attempts").select("id").limit(1);
  check("cannot read attempts", !r.data?.length);
  r = await a.from("profiles").select("id").limit(1);
  check("cannot read profiles", !r.data?.length);
  r = await a.from("exams").select("id").limit(1);
  check("cannot read base exams table", !r.data?.length);
  r = await a.from("exams_with_state").select("id,state").limit(1);
  check("can read exams_with_state (public schedule)", !!r.data?.length);
  r = await a.from("email_outbox").select("id").limit(1);
  check("cannot read email_outbox", !r.data?.length);
  r = await a.rpc("start_attempt", { p_practice_set_id: "00000000-0000-0000-0000-000000000000" });
  check("anonymous cannot start an attempt", !!r.error);
  r = await a.from("public_sample_options").select("is_correct").limit(1);
  check("public sample options are readable (intentional)", !!r.data?.length);
  r = await a.from("site_settings").select("key").like("key", "private.%");
  check("private settings hidden", !r.data?.length);

  console.log("Student A");
  const A = await makeUser("a");
  const B = await makeUser("b");
  r = await A.client.from("questions").select("id").limit(5);
  check("cannot read questions", !r.data?.length);
  r = await A.client.from("question_options").select("is_correct").limit(5);
  check("cannot read is_correct", !r.data?.length);
  r = await A.client.from("attempt_answers").select("id").limit(5);
  check("cannot read attempt_answers", !r.data?.length);
  r = await A.client.from("batches").select("whatsapp_community_url").limit(5);
  check("cannot read batches.whatsapp_community_url", !r.data?.length);
  r = await A.client.from("profiles").select("id").eq("id", B.id);
  check("cannot read another student's profile", !r.data?.length);
  r = await A.client.from("profiles").update({ role: "super_admin" }).eq("id", A.id).select();
  check("cannot change own role", !!r.error || !r.data?.length);
  const me = await pg.query("select role from public.profiles where id=$1", [A.id]);
  check("role is still student", me.rows[0]?.role === "student");
  r = await A.client.from("profiles").update({ admin_note: "x" }).eq("id", A.id).select();
  check("cannot change own admin_note", !!r.error || !r.data?.length);
  r = await A.client.rpc("grant_enrollment", { p_user_id: A.id, p_batch_id: "00000000-0000-0000-0000-000000000000" });
  check("cannot call grant_enrollment", !!r.error);
  r = await A.client.rpc("publish_exam_results", { p_exam_id: "00000000-0000-0000-0000-000000000000" });
  check("cannot publish results", !!r.error);
  r = await A.client.rpc("get_admin_kpis");
  check("cannot read admin KPIs", !!r.error);
  r = await A.client.from("audit_log").select("id").limit(1);
  check("cannot read audit log", !r.data?.length);
  r = await A.client.from("payments").insert({ user_id: A.id, amount_bdt: 1, method: "cash" });
  check("cannot insert payments", !!r.error);
  r = await A.client.from("enrollments").insert({ user_id: A.id, batch_id: (await pg.query("select id from public.batches limit 1")).rows[0].id });
  check("cannot self-enroll", !!r.error);
  r = await A.client.from("subscriptions").insert({ user_id: A.id, ends_at: new Date(Date.now() + 86400000).toISOString() });
  check("cannot self-subscribe", !!r.error);

  const batch = (await pg.query("select id from public.batches where slug='du-science-unit-prep'")).rows[0];
  r = await A.client.rpc("get_batch_member_info", { p_batch_id: batch.id });
  check("non-member gets no WhatsApp link", r.data?.member === false && !r.data?.whatsapp_community_url);
  const paidSet = (await pg.query("select id from public.practice_sets where access='subscription' limit 1")).rows[0];
  r = await A.client.rpc("start_attempt", { p_practice_set_id: paidSet.id });
  check("cannot start a subscription-only practice set", !!r.error && /no_access/.test(r.error.message));
  const batchSet = (await pg.query("select id from public.practice_sets where access='batch' limit 1")).rows[0];
  r = await A.client.rpc("start_attempt", { p_practice_set_id: batchSet.id });
  check("cannot start a batch-only practice set", !!r.error && /no_access/.test(r.error.message));

  console.log("Free practice attempt: answers never reach the browser early");
  const freeSet = (await pg.query("select id from public.practice_sets where access='free' and status='published' limit 1")).rows[0];
  r = await A.client.rpc("start_attempt", { p_practice_set_id: freeSet.id });
  check("can start a free set", !r.error && !!r.data, r.error?.message);
  const attemptId = r.data;
  r = await A.client.rpc("get_attempt_questions", { p_attempt_id: attemptId });
  const payload = JSON.stringify(r.data ?? {});
  check("questions returned", Array.isArray(r.data?.questions) && r.data.questions.length > 0);
  check("payload has no is_correct", !/is_correct/.test(payload));
  check("payload has no explanation", !/explanation/i.test(payload));
  r = await B.client.rpc("get_attempt_questions", { p_attempt_id: attemptId });
  check("another student cannot load the attempt", !!r.error);
  r = await B.client.rpc("get_attempt_result", { p_attempt_id: attemptId });
  check("another student cannot read the result", !!r.error);
  r = await A.client.rpc("get_attempt_result", { p_attempt_id: attemptId });
  check("result unavailable while attempt is open", !!r.error);
  const qs = (await A.client.rpc("get_attempt_questions", { p_attempt_id: attemptId })).data.questions;
  r = await A.client.rpc("save_answer", { p_attempt_id: attemptId, p_question_id: qs[0].id, p_option_id: qs[0].options[0].id, p_marked: false });
  check("can save an answer", !r.error, r.error?.message);
  r = await B.client.rpc("save_answer", { p_attempt_id: attemptId, p_question_id: qs[0].id, p_option_id: qs[0].options[0].id, p_marked: false });
  check("another student cannot save into this attempt", !!r.error);
  r = await A.client.rpc("submit_attempt", { p_attempt_id: attemptId });
  check("can submit", !r.error, r.error?.message);
  r = await A.client.rpc("get_attempt_result", { p_attempt_id: attemptId });
  check("practice result with answers available after submit", !r.error && /is_correct/.test(JSON.stringify(r.data)));
  r = await A.client.rpc("submit_attempt", { p_attempt_id: attemptId });
  check("submit is idempotent", !r.error);
  r = await A.client.rpc("save_answer", { p_attempt_id: attemptId, p_question_id: qs[0].id, p_option_id: qs[0].options[1].id, p_marked: false });
  check("cannot change answers after submit", !!r.error);

  console.log("Scheduled exam: nothing leaks before publish");
  const exam = (await pg.query("select e.id from public.exams e where e.status='scheduled' limit 1")).rows[0];
  r = await A.client.rpc("start_attempt", { p_exam_id: exam.id });
  check("non-member cannot start an exam", !!r.error && /no_access/.test(r.error.message), r.error?.message);

  ok = true;
} catch (e) {
  console.error("test run crashed:", e.message);
} finally {
  await pg.end();
  await cleanupUsers().catch((e) => console.error("cleanup:", e.message));
  void admin;
}
const passed = summary();
process.exit(ok && passed ? 0 : 1);
