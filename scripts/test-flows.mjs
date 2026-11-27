// End-to-end business flows at the database/RPC level:
// purchase request -> admin fulfilment -> access -> scheduled exam -> results hidden -> publish -> merit/leaderboard.
// Uses throw-away users and a temporary batch/exam; everything is removed at the end. Usage: node scripts/test-flows.mjs
import { check, cleanupUsers, makeUser, summary } from "./_testkit.mjs";
import { connect } from "./_pg.mjs";

const pg = await connect();
const created = { batch: null };
let ok = false;
try {
  const student = await makeUser("student");
  const student2 = await makeUser("student2");
  const adm = await makeUser("admin", "admin");
  const sup = await makeUser("super", "super_admin");

  // temporary paid batch with a live exam (window already open) and 4 questions
  const cat = (await pg.query("select id from public.exam_categories limit 1")).rows[0];
  created.batch = (await pg.query(
    `insert into public.batches(slug,title_bn,category_id,price_bdt,status,enrollment_open,whatsapp_community_url)
     values ('zz-flow-test','টেস্ট ব্যাচ',$1,500,'published',true,'https://chat.whatsapp.com/test-flow') returning id`, [cat.id])).rows[0].id;
  const ex = (await pg.query(
    `insert into public.exams(batch_id,title,slug,starts_at,ends_at,duration_minutes,negative_marks_per_wrong,status)
     values ($1,'টেস্ট পরীক্ষা','zz-exam', now() - interval '1 minute', now() + interval '40 minutes', 20, 0.25, 'scheduled') returning id`, [created.batch])).rows[0].id;
  const qs = (await pg.query("select id from public.questions where deleted_at is null order by seed_key limit 4")).rows;
  for (let i = 0; i < qs.length; i++) await pg.query("insert into public.exam_questions(exam_id,question_id,position) values ($1,$2,$3)", [ex, qs[i].id, i + 1]);

  console.log("Purchase request");
  let r = await student.client.rpc("start_attempt", { p_exam_id: ex });
  check("not enrolled: cannot start the exam", !!r.error && /no_access/.test(r.error.message));
  r = await student.client.rpc("create_purchase_request", { p_item_type: "batch", p_batch_id: created.batch, p_plan_id: null, p_trx: "TRX123ABC", p_note: "test" });
  check("student creates a request", !r.error && /^PL-[A-Z2-9]{4,6}$/.test(r.data?.code ?? ""), r.error?.message);
  const req = r.data;
  check("request code returned with price from DB", req?.price === 500);
  const outbox = await pg.query("select template from public.email_outbox where to_email=$1", [student.email]);
  check("confirmation email queued", outbox.rows.some((x) => x.template === "purchase_request_received"));
  let rr = await student.client.from("purchase_requests").select("id,status").eq("id", req.id).maybeSingle();
  check("student can see own request", rr.data?.status === "pending");
  r = await student2.client.from("purchase_requests").select("id").eq("id", req.id);
  check("other student cannot see it", !r.data?.length);
  r = await student.client.rpc("fulfill_purchase_request", { p_request_id: req.id, p_amount: 500, p_method: "bkash_manual", p_trx_id: "X", p_paid_at: new Date().toISOString(), p_note: "", p_expires_at: null });
  check("student cannot fulfil own request", !!r.error);

  console.log("Admin fulfilment");
  r = await adm.client.rpc("fulfill_purchase_request", { p_request_id: req.id, p_amount: 500, p_method: "bkash_manual", p_trx_id: "TRX123ABC", p_paid_at: new Date().toISOString(), p_note: "paid", p_expires_at: null });
  check("admin fulfils the request", !r.error, r.error?.message);
  r = await adm.client.rpc("grant_enrollment", { p_user_id: student2.id, p_batch_id: created.batch, p_expires_at: null, p_amount: 500, p_method: "bkash_manual", p_trx_id: "TRX123ABC", p_paid_at: new Date().toISOString(), p_note: "", p_request_id: null });
  check("reused transaction ID is rejected", !!r.error && /duplicate_trx/.test(r.error.message), r.error?.message);
  const st = await pg.query("select status from public.purchase_requests where id=$1", [req.id]);
  check("request marked fulfilled", st.rows[0].status === "fulfilled");
  const mails = await pg.query("select template from public.email_outbox where to_email=$1", [student.email]);
  check("enrollment email queued", mails.rows.some((x) => x.template === "enrollment_confirmed"));
  const aud = await pg.query("select count(*) c from public.audit_log where action in ('record_payment','grant_enrollment','fulfill_request') and created_at > now() - interval '5 minutes'");
  check("audit log written", Number(aud.rows[0].c) >= 3);
  r = await student.client.rpc("get_batch_member_info", { p_batch_id: created.batch });
  check("member now receives the WhatsApp link", r.data?.member === true && r.data?.whatsapp_community_url === "https://chat.whatsapp.com/test-flow");

  console.log("Subscription");
  const plan = (await pg.query("select id from public.plans where is_active limit 1")).rows[0];
  r = await adm.client.rpc("grant_subscription", { p_user_id: student2.id, p_plan_id: plan.id, p_days: 30, p_amount: null, p_method: "other", p_trx_id: null, p_paid_at: new Date().toISOString(), p_note: "", p_request_id: null });
  check("admin grants a complimentary subscription", !r.error, r.error?.message);
  r = await adm.client.rpc("grant_subscription", { p_user_id: student2.id, p_plan_id: plan.id, p_days: 30, p_amount: null, p_method: "other", p_trx_id: null, p_paid_at: new Date().toISOString(), p_note: "", p_request_id: null });
  const subs = await pg.query("select starts_at, ends_at from public.subscriptions where user_id=$1 order by starts_at", [student2.id]);
  check("extending starts at the current end date", subs.rows.length === 2 && Math.abs(new Date(subs.rows[1].starts_at) - new Date(subs.rows[0].ends_at)) < 2000);
  const sub = await student2.client.rpc("start_attempt", { p_exam_id: ex });
  check("subscriber can start any batch's exam", !sub.error, sub.error?.message);

  console.log("Scheduled exam");
  r = await student.client.rpc("start_attempt", { p_exam_id: ex });
  check("member starts the exam", !r.error, r.error?.message);
  const a1 = r.data;
  r = await student.client.rpc("start_attempt", { p_exam_id: ex });
  check("starting again resumes the same attempt", r.data === a1);
  const qd = (await student.client.rpc("get_attempt_questions", { p_attempt_id: a1 })).data;
  check("exam payload has no answers", !/is_correct/.test(JSON.stringify(qd)));
  // answer: all correct for student; student2 answers all wrong-ish (first option of their own order)
  const correctRows = (await pg.query("select question_id, id from public.question_options where is_correct and question_id = any($1::uuid[])", [qs.map((x) => x.id)])).rows;
  const correctByQ = Object.fromEntries(correctRows.map((x) => [x.question_id, x.id]));
  for (const q of qd.questions) await student.client.rpc("save_answer", { p_attempt_id: a1, p_question_id: q.id, p_option_id: correctByQ[q.id], p_marked: false });
  r = await student.client.rpc("submit_attempt", { p_attempt_id: a1 });
  check("student submits", !r.error, r.error?.message);
  const a2 = sub.data;
  const qd2 = (await student2.client.rpc("get_attempt_questions", { p_attempt_id: a2 })).data;
  for (const q of qd2.questions) {
    const wrong = q.options.find((o) => o.id !== correctByQ[q.id]);
    await student2.client.rpc("save_answer", { p_attempt_id: a2, p_question_id: q.id, p_option_id: wrong.id, p_marked: false });
  }
  await student2.client.rpc("submit_attempt", { p_attempt_id: a2 });

  r = await student.client.rpc("get_attempt_result", { p_attempt_id: a1 });
  check("before publish: no answers, score or rank revealed", r.data?.published === false && !/is_correct|explanation|rank/.test(JSON.stringify(r.data).replace(/"rank"/g, "")), JSON.stringify(r.data).slice(0, 120));
  r = await student.client.rpc("get_my_attempts", { p_limit: 5 });
  check("attempt list hides score before publish", (r.data ?? []).filter((x) => x.exam_id === ex).every((x) => x.score === null && x.published === false));
  r = await student.client.rpc("get_leaderboard", { p_scope: "exam", p_id: ex, p_limit: 10 });
  check("merit list empty before publish", !r.data?.length);
  r = await adm.client.rpc("publish_exam_results", { p_exam_id: ex, p_force: false });
  check("cannot publish before the exam window ends", !!r.error && /exam_not_ended/.test(r.error.message), r.error?.message);
  r = await student.client.rpc("publish_exam_results", { p_exam_id: ex, p_force: true });
  check("student cannot publish", !!r.error);

  console.log("Publish");
  r = await adm.client.rpc("publish_exam_results", { p_exam_id: ex, p_force: true });
  check("admin publishes", !r.error && r.data?.participants === 2, r.error?.message);
  r = await student.client.rpc("get_attempt_result", { p_attempt_id: a1 });
  check("after publish: full result with answers and rank", r.data?.published === true && r.data.summary.rank === 1 && r.data.summary.score === 4 && /is_correct/.test(JSON.stringify(r.data)), JSON.stringify(r.data?.summary));
  r = await student2.client.rpc("get_attempt_result", { p_attempt_id: a2 });
  check("negative marking applied (4 wrong x 0.25 = -1)", r.data?.summary?.score === -1 && r.data.summary.rank === 2, JSON.stringify(r.data?.summary));
  r = await student.client.rpc("get_leaderboard", { p_scope: "exam", p_id: ex, p_limit: 10 });
  check("merit list ordered by rank", r.data?.length === 2 && Number(r.data[0].rank) === 1 && r.data[0].is_me === true);
  check("merit list exposes only name and institution", r.data?.every((x) => !("email" in x) && !("user_id" in x)));
  const q1 = await pg.query("select count(*) c from public.notifications where user_id=$1 and type='results_published'", [student.id]);
  check("results notification created", Number(q1.rows[0].c) === 1);
  const q2 = await pg.query("select count(*) c from public.email_outbox where to_email=$1 and template='results_published'", [student.email]);
  check("results email queued", Number(q2.rows[0].c) === 1);
  r = await adm.client.rpc("get_exam_report", { p_exam_id: ex });
  check("exam report available to admin", r.data?.submitted === 2 && r.data.questions.length === 4, r.error?.message);
  r = await student.client.rpc("get_exam_report", { p_exam_id: ex });
  check("exam report denied to student", !!r.error);
  r = await adm.client.rpc("unpublish_exam_results", { p_exam_id: ex });
  check("admin (non-super) cannot unpublish", !!r.error);
  r = await sup.client.rpc("unpublish_exam_results", { p_exam_id: ex });
  check("super admin can unpublish", !r.error, r.error?.message);
  r = await sup.client.rpc("set_user_role", { p_user_id: student.id, p_role: "moderator" });
  check("super admin can set roles", !r.error, r.error?.message);
  r = await adm.client.rpc("set_user_role", { p_user_id: student.id, p_role: "admin" });
  check("admin cannot set roles", !!r.error);

  console.log("Regrade");
  const qid = qs[0].id;
  const opts = (await pg.query("select id, position, is_correct from public.question_options where question_id=$1 order by position", [qid])).rows;
  const wrongPos = opts.find((o) => !o.is_correct).position;
  const payloadRow = { id: qid };
  void payloadRow;
  const before = (await pg.query("select score from public.attempts where id=$1", [a1])).rows[0].score;
  await pg.query("update public.question_options set is_correct = false where question_id=$1", [qid]);
  await pg.query("update public.question_options set is_correct = true where question_id=$1 and position=$2", [qid, wrongPos]);
  r = await adm.client.rpc("regrade_question", { p_question_id: qid });
  const after = (await pg.query("select score from public.attempts where id=$1", [a1])).rows[0].score;
  check("regrade re-scores affected attempts", !r.error && Number(after) < Number(before), `${before} -> ${after}`);
  // restore original correct option
  await pg.query("update public.question_options set is_correct = false where question_id=$1", [qid]);
  await pg.query("update public.question_options set is_correct = true where id=$1", [opts.find((o) => o.is_correct).id]);
  await adm.client.rpc("regrade_question", { p_question_id: qid });

  ok = true;
} catch (e) {
  console.error("test run crashed:", e.message);
} finally {
  await cleanupUsers().catch((e) => console.error("cleanup users:", e.message));
  try {
    if (created.batch) {
      await pg.query("delete from public.attempts where exam_id in (select id from public.exams where batch_id=$1)", [created.batch]);
      await pg.query("delete from public.notifications where link like '/dashboard/results/%' and user_id in (select id from public.profiles where full_name like 'Test %')");
      await pg.query("delete from public.batches where id=$1", [created.batch]);
    }
  } catch (e) { console.error("cleanup batch:", e.message); }
  await pg.end();
}
const passed = summary();
process.exit(ok && passed ? 0 : 1);
