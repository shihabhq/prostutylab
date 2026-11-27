import { physics, chemistry, biology } from "./questions-science.mjs";
import { higherMath, english, gk } from "./questions-math-lang-gk.mjs";

const groups = [physics, chemistry, higherMath, biology, english, gk];
const DIFF = { e: "easy", m: "medium", h: "hard" };

/** Flattened list: { key, index, stem, options, correct, explanation, public, difficulty } */
let counter = 0;
/** Rotate options so the stored position of the correct answer is spread evenly (students still get per-attempt shuffling). */
function balance(options, correct) {
  const n = options.length;
  const target = counter++ % n;
  const shift = (target - correct + n) % n;
  return { options: options.map((_, i) => options[(i - shift + n) % n]), correct: target };
}

export const allQuestions = groups.flatMap((g) =>
  Object.entries(g).flatMap(([key, items]) =>
    items.map(([stem, opts, corr, explanation, flags = ""], index) => {
      const { options, correct } = balance(opts, corr);
      return {
      key, index, stem, options, correct, explanation,
      public: flags.includes("P"),
      difficulty: DIFF[[...flags].find((c) => DIFF[c]) ?? "m"],
    }; }),
  ),
);
