import { markupToRich, contentHash } from "../../shared/rich.ts";
import { physics, chemistry, biology } from "./questions-science.mjs";
import { higherMath, english, gk } from "./questions-math-lang-gk.mjs";
import { physicsGenerated } from "./gen/physics.mjs";
import { chemistryGenerated } from "./gen/chemistry.mjs";
import { mathGenerated } from "./gen/math.mjs";
import { biologyMore, humanPhysiology, ecologyMicro } from "./questions-biology-more.mjs";
import { englishGenerated } from "./gen/english.mjs";
import { gkGenerated } from "./gen/gk.mjs";
import { papers as rawPapers } from "./past/index.mjs";

// Hand-written groups come before generated ones for the same key, so existing question indexes (seed keys) never shift.
const groups = [physics, physicsGenerated, chemistry, chemistryGenerated, higherMath, mathGenerated, biology, biologyMore, humanPhysiology, ecologyMicro, english, englishGenerated, gk, gkGenerated];
const DIFF = { e: "easy", m: "medium", h: "hard" };

/** Flattened list: { key, index, stem, options, correct, explanation, public, difficulty } */
let counter = 0;
const seq = {};
/** Rotate options so the stored position of the correct answer is spread evenly (students still get per-attempt shuffling). */
function balance(options, correct, id) {
  const n = options.length;
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const target = (h >>> 0) % n; // stable per question, so re-seeding never reshuffles existing questions
  const shift = (target - correct + n) % n;
  return { options: options.map((_, i) => options[(i - shift + n) % n]), correct: target };
}

const seenStems = new Set();
const norm = (s) => contentHash(markupToRich(s).text);

export const allQuestions = groups.flatMap((g) =>
  Object.entries(g).flatMap(([key, items]) =>
    items.filter(([stem]) => { const k = norm(stem); if (seenStems.has(k)) return false; seenStems.add(k); return true; }) // first occurrence wins
    .map(([stem, opts, corr, explanation, flags = ""]) => {
      const index = (seq[key] = (seq[key] ?? -1) + 1);
      const { options, correct } = balance(opts, corr, `${key}#${index}`);
      return {
      key, index, stem, options, correct, explanation,
      public: flags.includes("P"),
      difficulty: DIFF[[...flags].find((c) => DIFF[c]) ?? "m"],
    }; }),
  ),
);

/**
 * Past admission questions. Two papers often share a question, so each distinct question (stem + options) is stored once
 * and papers point at it by seed key. "Which is correct?"-style stems repeat with different options, hence the options in the hash.
 */
const fullHash = (q) => [norm(q.stem), ...q.options.map(norm).sort()].join("|");
const keyByHash = new Map(allQuestions.map((q) => [fullHash(q), `${q.key}#${q.index}`]));
export const pastQuestions = [];
export const papers = rawPapers.map((p) => ({
  ...p,
  seedKeys: [...new Set(p.items.map((item) => {
    const h = fullHash(item);
    if (!keyByHash.has(h)) {
      const seedKey = `past/${p.slug}#${item.no}`;
      keyByHash.set(h, seedKey);
      pastQuestions.push({ ...item, seedKey, sourceKind: "past_paper", sourceLabel: item.label ?? p.label, sourceYear: item.year ?? (Number(p.year) || null) });
    }
    return keyByHash.get(h);
  }))],
}));
