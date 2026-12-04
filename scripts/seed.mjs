// Idempotent launch seed. Keyed by slugs / seed keys: re-running updates instead of duplicating.
// Usage: node --import tsx scripts/seed.mjs        (never seeds users, reviews, testimonials or leaderboard entries)
import { connect } from "./_pg.mjs";
import { loadEnv } from "./_env.mjs";
import { categories, subjects, chapters } from "../supabase/seed/taxonomy.mjs";
import { allQuestions, pastQuestions, papers } from "../supabase/seed/all-questions.mjs";
import { instructor, plans, batches, posts, hubs, freePractice, settings } from "../supabase/seed/content.mjs";
import { markupToRich, tiptapToHtml, tiptapToText, contentHash, normalizeText } from "../shared/rich.ts";

const env = loadEnv();
const c = await connect();
const q = (text, params) => c.query(text, params);
const one = async (text, params) => (await q(text, params)).rows[0];

/** blocks -> tiptap doc */
function blocksToDoc(blocks) {
  const inline = (t) => markupToRich(t).json.content[0].content ?? [];
  const li = (t) => ({ type: "listItem", content: [{ type: "paragraph", content: inline(t) }] });
  return {
    type: "doc",
    content: blocks.map((b) =>
      b.h ? { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: b.h }] }
      : b.ul ? { type: "bulletList", content: b.ul.map(li) }
      : b.ol ? { type: "orderedList", content: b.ol.map(li) }
      : { type: "paragraph", content: inline(b.p) }),
  };
}
const richOf = (blocks) => { const json = blocksToDoc(blocks); return { json, html: tiptapToHtml(json), text: normalizeText(tiptapToText(json)) }; };

const stats = {};
const bump = (k, n = 1) => (stats[k] = (stats[k] ?? 0) + n);

try {
  await q("begin");
  await q("set local statement_timeout = '15min'"); // the full load is large; this applies to this transaction only

  // ---- taxonomy ----
  const catId = {};
  for (const x of categories) {
    const r = await one(
      `insert into public.exam_categories(slug,name_bn,name_en,description_bn,icon,sort_order,status)
       values ($1,$2,$3,$4,$5,$6,'active')
       on conflict (slug) do update set name_bn=excluded.name_bn, name_en=excluded.name_en, description_bn=excluded.description_bn, icon=excluded.icon, sort_order=excluded.sort_order
       returning id`, [x.slug, x.name_bn, x.name_en, x.description_bn, x.icon, x.sort_order]);
    catId[x.slug] = r.id; bump("categories");
  }
  const subjId = {};
  for (const s of subjects) {
    const r = await one(
      `insert into public.subjects(slug,name_bn,name_en,description_bn,icon,level,status,sort_order)
       values ($1,$2,$3,$4,$5,$6::public.subject_level,$7::public.content_status,$8)
       on conflict (slug) do update set name_bn=excluded.name_bn, name_en=excluded.name_en, description_bn=excluded.description_bn, icon=excluded.icon, level=excluded.level, status=excluded.status, sort_order=excluded.sort_order
       returning id`, [s.slug, s.name_bn, s.name_en, s.description_bn, s.icon, s.level, s.status, s.sort_order]);
    subjId[s.slug] = r.id; bump("subjects");
  }
  const chId = {}, topicId = {}, topicChapter = {};
  let order = 0;
  for (const [subject, slug, name_bn, name_en, status, topics] of chapters) {
    order += 10;
    const r = await one(
      `insert into public.chapters(subject_id,slug,name_bn,name_en,status,sort_order)
       values ($1,$2,$3,$4,$5::public.content_status,$6)
       on conflict (subject_id,slug) do update set name_bn=excluded.name_bn, name_en=excluded.name_en, status=excluded.status, sort_order=excluded.sort_order
       returning id`, [subjId[subject], slug, name_bn, name_en, status, order]);
    chId[`${subject}/${slug}`] = r.id; bump("chapters");
    let to = 0;
    for (const [tslug, tbn, ten] of topics) {
      to += 10;
      const t = await one(
        `insert into public.topics(chapter_id,slug,name_bn,name_en,status,sort_order)
         values ($1,$2,$3,$4,'active',$5)
         on conflict (chapter_id,slug) do update set name_bn=excluded.name_bn, name_en=excluded.name_en, status=excluded.status, sort_order=excluded.sort_order
         returning id`, [r.id, tslug, tbn, ten, to]);
      topicId[`${subject}/${slug}/${tslug}`] = t.id; topicChapter[t.id] = r.id; bump("topics");
    }
  }

  // ---- questions ----
  const qIds = {};          // subject slug -> [ids] ; key -> [ids]
  const byKey = {};
  const letters = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"];
  void letters;
  // Batched: 4 round trips per 60 questions instead of ~8 per question.
  const CHUNK = 60;
  const idBySeedKey = new Map();
  const pastByKey = {};     // topic key -> [ids] of past-paper questions (kept out of qIds/byKey so existing exams and free sets stay stable)
  const everyQuestion = [...allQuestions.map((x) => ({ ...x, seedKey: `${x.key}#${x.index}`, sourceKind: "seed_ai" })), ...pastQuestions];
  for (let start = 0; start < everyQuestion.length; start += CHUNK) {
    const chunk = everyQuestion.slice(start, start + CHUNK);
    const params = [];
    const rows = chunk.map((item) => {
      const [subject, chapter] = item.key.split("/");
      const stem = markupToRich(item.stem);
      const expl = markupToRich(item.explanation);
      const base = params.length;
      params.push(subjId[subject], chId[`${subject}/${chapter}`], topicId[item.key], item.difficulty, stem.json, stem.html, stem.text,
        expl.json, expl.html, expl.text, item.public, contentHash(stem.text), item.seedKey, item.sourceKind, item.sourceLabel ?? null, item.sourceYear ?? null);
      return `(${Array.from({ length: 16 }, (_, i) => `$${base + i + 1}${{ 3: "::public.difficulty", 13: "::public.source_kind", 15: "::int" }[i] ?? ""}`).join(",")},'needs_review')`;
    });
    const res = await q(
      `insert into public.questions(subject_id,chapter_id,topic_id,difficulty,stem_json,stem_html,stem_text,explanation_json,explanation_html,explanation_text,
         is_public_sample,content_hash,seed_key,source_kind,source_label,source_year,review_status)
       values ${rows.join(",")}
       on conflict (seed_key) do update set subject_id=excluded.subject_id, chapter_id=excluded.chapter_id, topic_id=excluded.topic_id, difficulty=excluded.difficulty,
         stem_json=excluded.stem_json, stem_html=excluded.stem_html, stem_text=excluded.stem_text, explanation_json=excluded.explanation_json,
         explanation_html=excluded.explanation_html, explanation_text=excluded.explanation_text, is_public_sample=excluded.is_public_sample,
         content_hash=excluded.content_hash, source_kind=excluded.source_kind, source_label=excluded.source_label, source_year=excluded.source_year
       returning id, seed_key`, params);
    const idBySeed = new Map(res.rows.map((r) => [r.seed_key, r.id]));
    const ids = chunk.map((item) => idBySeed.get(item.seedKey));

    await q("update public.question_options set is_correct=false where question_id = any($1::uuid[]) and is_correct", [ids]);
    const op = [];
    const orows = [];
    chunk.forEach((item, ci) => item.options.forEach((text, i) => {
      const o = markupToRich(text);
      const b = op.length;
      op.push(ids[ci], i + 1, o.json, o.html, o.text);
      orows.push(`($${b + 1},$${b + 2},$${b + 3},$${b + 4},$${b + 5})`);
    }));
    await q(
      `insert into public.question_options(question_id,position,content_json,content_html,content_text)
       values ${orows.join(",")}
       on conflict (question_id,position) do update set content_json=excluded.content_json, content_html=excluded.content_html, content_text=excluded.content_text`, op);
    await q(
      `update public.question_options o set is_correct = true from unnest($1::uuid[], $2::int[]) as t(qid,pos) where o.question_id = t.qid and o.position = t.pos`,
      [ids, chunk.map((item) => item.correct + 1)]);
    chunk.forEach((item, ci) => {
      const subject = item.key.split("/")[0];
      idBySeedKey.set(item.seedKey, ids[ci]);
      bump("questions");
      if (item.sourceKind === "past_paper") { (pastByKey[item.key] ??= []).push(ids[ci]); return; }
      (byKey[item.key] ??= []).push(ids[ci]);
      (qIds[subject] ??= []).push(ids[ci]);
    });
  }

  // ---- instructor ----
  const ins = await one(
    `insert into public.instructors(name,slug,designation,institution,bio_json,bio_html,is_active) values ($1,$2,$3,$4,$5,$6,true)
     on conflict (slug) do update set name=excluded.name, designation=excluded.designation, institution=excluded.institution, bio_json=excluded.bio_json, bio_html=excluded.bio_html returning id`,
    [instructor.name, instructor.slug, instructor.designation, instructor.institution, richOf(instructor.bio).json, richOf(instructor.bio).html]);

  // ---- plans ----
  for (const p of plans) {
    const ex = await one("select id from public.plans where name_bn=$1", [p.name_bn]);
    if (ex) await q("update public.plans set duration_days=$2, sort_order=$3 where id=$1", [ex.id, p.duration_days, p.sort_order]); // price kept (owner-editable)
    else await q("insert into public.plans(name_bn,duration_days,price_bdt,sort_order) values ($1,$2,$3,$4)", [p.name_bn, p.duration_days, p.price_bdt, p.sort_order]);
    bump("plans");
  }

  // ---- batches, curriculum, exams ----
  const batchId = {}, practiceIds = {};
  const dhakaAt20 = (dayOffset) => {
    const d = new Date(Date.now() + dayOffset * 86400000);
    const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(d);
    return new Date(`${ymd}T20:00:00+06:00`);
  };
  /** Past questions of a batch's papers, per subject, in a stable order. */
  const keyToSubject = new Map(everyQuestion.map((x) => [x.seedKey, x.key.split("/")[0]]));
  const pastPool = (batch) => {
    const pool = {};
    const seen = new Set();
    for (const p of papers.filter((x) => x.batch === batch)) for (const k of p.seedKeys) {
      if (seen.has(k)) continue; seen.add(k);
      (pool[keyToSubject.get(k)] ??= []).push(idBySeedKey.get(k));
    }
    return pool;
  };
  for (const b of batches) {
    const pool = b.exams.some((e) => e.past) ? pastPool(b.slug) : {};
    const taken = {};
    const desc = richOf(b.description);
    const exists = await one("select id from public.batches where slug=$1", [b.slug]);
    const params = [b.slug, b.title_bn, b.title_en, b.subtitle, catId[b.category], desc.html, desc.json, b.highlights, b.total_exams, b.price_bdt, b.compare_at_price_bdt ?? null,
      JSON.stringify(b.faq), b.status, b.is_featured ?? false, b.sort_order];
    let id;
    if (exists) {
      id = exists.id; // price/status stay owner-editable after the first seed; only content refreshes
      await q(`update public.batches set title_bn=$2, title_en=$3, subtitle=$4, category_id=$5, description_html=$6, description_json=$7, highlights=$8, faq=$9::jsonb where id=$1`,
        [id, b.title_bn, b.title_en, b.subtitle, catId[b.category], desc.html, desc.json, b.highlights, JSON.stringify(b.faq)]);
    } else {
      id = (await one(`insert into public.batches(slug,title_bn,title_en,subtitle,category_id,description_html,description_json,highlights,total_exams,price_bdt,compare_at_price_bdt,faq,status,is_featured,sort_order,start_date,end_date)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::public.batch_status,$14,$15,$16,$17) returning id`,
        [...params, b.exams.length ? dhakaAt20(b.exams[0].dayOffset).toISOString().slice(0, 10) : null, b.exams.length ? dhakaAt20(b.exams.at(-1).dayOffset + 3).toISOString().slice(0, 10) : null])).id;
    }
    batchId[b.slug] = id; bump("batches");
    await q("insert into public.batch_instructors(batch_id,instructor_id,role_label,sort_order) values ($1,$2,'একাডেমিক টিম',1) on conflict (batch_id,instructor_id) do nothing", [id, ins.id]);

    const examIds = {};
    for (const e of b.exams) {
      const starts = dhakaAt20(e.dayOffset);
      const minutes = e.duration ?? 30;
      const ends = new Date(starts.getTime() + (minutes + 30) * 60000); // exam + 30 min join window
      const ex = await one("select id from public.exams where batch_id=$1 and slug=$2", [id, e.slug]);
      let eid;
      if (ex) {
        eid = ex.id;
        await q("update public.exams set title=$2, syllabus_text=$3 where id=$1", [eid, e.title, e.syllabus]); // schedule stays admin-controlled
      } else {
        eid = (await one(`insert into public.exams(batch_id,title,slug,syllabus_text,starts_at,ends_at,duration_minutes,marks_per_question,negative_marks_per_wrong,status,
            description_html,description_json)
            values ($1,$2,$3,$4,$5,$6,$10,1,0.25,$7::public.exam_status,$8,$9) returning id`,
          [id, e.title, e.slug, e.syllabus, starts.toISOString(), ends.toISOString(), b.status === "published" ? "scheduled" : "draft",
            richOf([{ p: "এটি একটি মডেল টেস্ট। প্রতি প্রশ্নে ১ নম্বর; প্রতি ভুল উত্তরে ০.২৫ নম্বর কাটা যাবে। ফলাফল প্রকাশের পর সমাধান ও মেধাতালিকা দেখা যাবে।" }]).html,
            richOf([{ p: "এটি একটি মডেল টেস্ট। প্রতি প্রশ্নে ১ নম্বর; প্রতি ভুল উত্তরে ০.২৫ নম্বর কাটা যাবে। ফলাফল প্রকাশের পর সমাধান ও মেধাতালিকা দেখা যাবে।" }]).json, minutes])).id;
      }
      examIds[e.slug] = eid;
      // questions: first N of each subject, in a stable order
      let pos = 0;
      await q("delete from public.exam_questions eq where eq.exam_id=$1 and not exists (select 1 from public.attempts a where a.exam_id=eq.exam_id)", [eid]);
      const used = new Set();
      for (const [subject, count] of e.subjects) {
        // `past: true` exams take the next unused past questions, so a batch's model tests never overlap
        const from = e.past ? (taken[subject] ?? 0) : 0;
        if (e.past) taken[subject] = from + count;
        for (const qid of ((e.past ? pool : qIds)[subject] ?? []).slice(from, from + count)) {
          if (used.has(qid)) continue; used.add(qid);
          await q("insert into public.exam_questions(exam_id,question_id,position) values ($1,$2,$3) on conflict (exam_id,question_id) do nothing", [eid, qid, ++pos]);
        }
      }
      bump("exams");
    }
    await q("delete from public.batch_curriculum_items where batch_id=$1", [id]);
    let cp = 0;
    for (const cur of b.curriculum) {
      await q("insert into public.batch_curriculum_items(batch_id,position,title,description,exam_id) values ($1,$2,$3,$4,$5)", [id, ++cp, cur.title, cur.description, cur.exam ? examIds[cur.exam] ?? null : null]);
    }
  }

  // ---- practice sets ----
  const upsertSet = async ({ slug, title, kind, access, status, selection, count, batch, subject, chapter, topic, ids }) => {
    const row = await one(
      `insert into public.practice_sets(slug,title,kind,access,status,selection,question_count,batch_id,subject_id,chapter_id,topic_id,negative_marks_per_wrong)
       values ($1,$2,$3::public.practice_kind,$4::public.practice_access,$5::public.practice_status,$6::public.practice_selection,$7,$8,$9,$10,$11,0)
       on conflict (slug) do update set title=excluded.title, kind=excluded.kind, selection=excluded.selection, question_count=excluded.question_count,
         batch_id=excluded.batch_id, subject_id=excluded.subject_id, chapter_id=excluded.chapter_id, topic_id=excluded.topic_id
       returning id`, [slug, title, kind, access, status, selection, count ?? null, batch ?? null, subject ?? null, chapter ?? null, topic ?? null]);
    if (selection === "fixed") {
      await q("delete from public.practice_set_questions where practice_set_id=$1", [row.id]);
      if (ids.length) await q("insert into public.practice_set_questions(practice_set_id,question_id,position) select $1, t.id, t.ord from unnest($2::uuid[]) with ordinality as t(id, ord)", [row.id, ids]);
    }
    bump("practice_sets");
    return row.id;
  };
  const freeSlugs = new Set(freePractice.map((f) => f.slug));
  for (const f of freePractice) {
    const [subject, chapter] = f.key.split("/");
    practiceIds[f.slug] = await upsertSet({ slug: f.slug, title: f.title, kind: "topic", access: "free", status: "published", selection: "fixed",
      subject: subjId[subject], chapter: chId[`${subject}/${chapter}`], topic: topicId[f.key], ids: byKey[f.key] ?? [] });
  }
  for (const [subject, slug, name_bn, , status] of chapters) {
    if (status !== "active") continue;
    const ids = [byKey, pastByKey].flatMap((m) => Object.entries(m).filter(([k]) => k.startsWith(`${subject}/${slug}/`)).flatMap(([, v]) => v));
    if (!ids.length) continue;
    const sSlug = `${subject}-${slug}-practice`;
    if (freeSlugs.has(sSlug)) continue;
    const subjName = subjects.find((s) => s.slug === subject).name_bn;
    await upsertSet({ slug: sSlug, title: `${subjName}: ${name_bn} — অনুশীলন সেট`, kind: "chapter", access: "subscription", status: "published",
      // big chapters draw 20 random questions per attempt; small ones are a fixed list
      selection: ids.length > 30 ? "random_from_scope" : "fixed", count: ids.length > 30 ? 20 : undefined,
      subject: subjId[subject], chapter: chId[`${subject}/${slug}`], ids });
  }
  for (const b of batches) {
    for (const [subject, count] of b.practice) {
      const sn = subjects.find((s) => s.slug === subject).name_bn;
      await upsertSet({ slug: `${b.slug}-${subject}-random`, title: `${sn} — র‍্যান্ডম অনুশীলন`, kind: "batch_practice", access: "batch", status: "published",
        selection: "random_from_scope", count, batch: batchId[b.slug], subject: subjId[subject], ids: [] });
    }
  }

  for (const p of papers) {
    if (p.batch ? !batchId[p.batch] : !p.access) throw new Error(`${p.slug}: unknown batch ${p.batch}`);
    await upsertSet({ slug: `past-${p.slug}`, title: `${p.title} — প্রশ্ন ও সমাধান`, kind: "past_paper", access: p.access ?? "batch", status: "published", selection: "fixed",
      batch: p.batch ? batchId[p.batch] : null, subject: p.batch ? null : subjId[keyToSubject.get(p.seedKeys[0])], ids: p.seedKeys.map((k) => idBySeedKey.get(k)) });
  }

  // ---- posts ----
  const postId = {};
  for (const p of posts) {
    const body = richOf(p.blocks);
    const subjIds = (p.subjects ?? []).map((s) => subjId[s]).filter(Boolean);
    const r = await one(
      `insert into public.posts(slug,title,excerpt,body_json,body_html,category,tags,author_name,status,published_at,seo_description,related_subject_ids)
       values ($1,$2,$3,$4,$5,$6::public.post_category,$7,'ProstutyLab Academic Team','published',now(),$3,$8)
       on conflict (slug) do update set title=excluded.title, excerpt=excluded.excerpt, body_json=excluded.body_json, body_html=excluded.body_html, category=excluded.category, tags=excluded.tags,
         seo_description=excluded.seo_description, related_subject_ids=excluded.related_subject_ids returning id`,
      [p.slug, p.title, p.excerpt, body.json, body.html, p.category, p.tags, subjIds]);
    postId[p.slug] = r.id; bump("posts");
  }
  for (const b of batches) {
    if (b.slug === "du-science-unit-prep") await q("update public.posts set related_batch_ids = array[$1::uuid] where slug = 'negative-marking-kivabe-kaj-kore'", [batchId[b.slug]]);
  }

  // ---- prep hubs ----
  for (const h of hubs) {
    const intro = richOf(h.intro);
    await q(
      `insert into public.prep_hubs(slug,title,intro_json,intro_html,exam_pattern,batch_ids,practice_set_ids,post_ids,faq,status,seo_description)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::public.content_status,$11)
       on conflict (slug) do update set title=excluded.title, intro_json=excluded.intro_json, intro_html=excluded.intro_html, exam_pattern=excluded.exam_pattern,
         batch_ids=excluded.batch_ids, practice_set_ids=excluded.practice_set_ids, post_ids=excluded.post_ids, faq=excluded.faq, status=excluded.status`,
      [h.slug, h.title, intro.json, intro.html, h.pattern ? JSON.stringify(h.pattern) : null, h.batches.map((s) => batchId[s]).filter(Boolean),
        h.practiceSlugs.map((s) => practiceIds[s]).filter(Boolean), h.posts.map((s) => postId[s]).filter(Boolean), JSON.stringify(h.faq), h.status, intro.text.slice(0, 155)]);
    bump("prep_hubs");
  }

  // ---- site settings (never overwrites values an admin has already set) ----
  const wa = (env.NEXT_PUBLIC_ADMIN_WHATSAPP ?? "").replace(/\D/g, "");
  const entries = { ...settings, admin_whatsapp: wa, support_email: "", social: {} };
  for (const [key, value] of Object.entries(entries)) {
    await q("insert into public.site_settings(key,value) values ($1,$2::jsonb) on conflict (key) do nothing", [key, JSON.stringify(value)]);
  }

  await q("commit");
  console.log("seed complete:", Object.entries(stats).map(([k, v]) => `${k} ${v}`).join(" | "));
} catch (e) {
  await q("rollback");
  console.error("seed failed:", e.message);
  process.exitCode = 1;
} finally {
  await c.end();
}
