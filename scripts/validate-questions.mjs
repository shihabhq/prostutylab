// Validates seed questions: option count, exactly one correct, non-empty explanation, no duplicates, valid taxonomy.
// Usage: node --import tsx scripts/validate-questions.mjs
import { chapters, subjects } from "../supabase/seed/taxonomy.mjs";
import { allQuestions as bank, pastQuestions, papers } from "../supabase/seed/all-questions.mjs";
import { markupToRich, contentHash } from "../shared/rich.ts";

const errors = [];
const allQuestions = [...bank, ...pastQuestions];
const subjectSlugs = new Set(subjects.map((s) => s.slug));
const topicKeys = new Set();
for (const [s, c, , , , topics] of chapters) for (const [t] of topics) topicKeys.add(`${s}/${c}/${t}`);

const seen = new Map();
let n = 0, pub = 0;
const perKey = {};
for (const q of allQuestions) {
  n++;
  const where = q.seedKey ?? `${q.key}#${q.index}`;
  const [subject] = q.key.split("/");
  if (!subjectSlugs.has(subject)) errors.push(`${where}: unknown subject`);
  if (!topicKeys.has(q.key)) errors.push(`${where}: unknown taxonomy key`);
  if (q.options.length < 2 || q.options.length > 6) errors.push(`${where}: ${q.options.length} options`);
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) errors.push(`${where}: correct index out of range`);
  if (new Set(q.options.map((o) => o.trim())).size !== q.options.length) errors.push(`${where}: duplicate options`);
  if (q.options.some((o) => !o.trim())) errors.push(`${where}: empty option`);
  if (!q.explanation?.trim()) errors.push(`${where}: empty explanation`);
  if (!q.stem?.trim()) errors.push(`${where}: empty stem`);
  // past papers reuse stems such as "কোনটি শুদ্ধ?" with different options, so options count towards the identity there
  const h = contentHash(markupToRich(q.stem).text) + (q.seedKey ? q.options.join("|") : "");
  if (seen.has(h)) errors.push(`${where}: duplicate of ${seen.get(h)}`); else seen.set(h, where);
  if (q.public) pub++;
  perKey[q.key] = (perKey[q.key] ?? 0) + 1;
  // KaTeX smoke test: rendered output must not contain the error colour
  const html = markupToRich(q.stem + "\n\n" + q.options.join("\n\n") + "\n\n" + q.explanation).html;
  if (/katex-error/.test(html)) errors.push(`${where}: LaTeX failed to render`);
}
// the seed needs either a batch or an access level for every paper's practice set
for (const p of papers) if (!p.batch && !p.access) errors.push(`${p.slug}: header needs @batch or @access`);
const positions = [0, 0, 0, 0, 0, 0];
allQuestions.forEach((q) => positions[q.correct]++);
console.log(`questions: ${n} | public samples: ${pub} (${Math.round((pub / n) * 100)}%) | correct-option spread:`, positions.slice(0, 4).join("/"));
console.log(`past papers: ${papers.length} | distinct past questions: ${pastQuestions.length}`);
console.log("topics with questions:", Object.keys(perKey).length, "of", topicKeys.size);
const empty = [...topicKeys].filter((k) => !perKey[k]);
if (empty.length) console.log("active topics without questions:", empty.join(", "));
if (errors.length) { console.error(`\n${errors.length} problem(s):`); errors.forEach((e) => console.error(" -", e)); process.exit(1); }
console.log("OK: all questions valid");
