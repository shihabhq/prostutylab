// Helpers for computed (parametric) questions: the answer is calculated in code from the formula, so it is correct by construction.
export const g10 = "g = 10 m/s² ধরো";

/** trims to 4 significant digits, drops trailing zeros */
export function fmt(x) {
  if (!Number.isFinite(x)) throw new Error("non-finite value");
  if (Number.isInteger(x)) return String(x);
  return String(Number(x.toPrecision(4)));
}

/**
 * Builds one MCQ tuple [stem, options, correctIndex, explanation, flags].
 * answer and wrong are display strings. The correct option is placed first; the seed loader rebalances positions.
 */
export function mcq({ stem, answer, wrong, explain, flag = "m" }) {
  const options = [answer];
  for (const w of wrong) if (!options.includes(w)) options.push(w);
  const m = answer.match(/^(-?\d+(?:\.\d+)?)(.*)$/);
  if (options.length < 4 && m) {
    const n = Number(m[1]);
    for (const d of [n * 2, n / 2, n * 4, n / 4, n + 1, n - 1, n * 10]) {
      if (options.length >= 4) break;
      if (d <= 0 && n > 0) continue;
      const t = fmt(d) + m[2];
      if (!options.includes(t)) options.push(t);
    }
  }
  // last resort: perturb one number inside the answer text (keeps the format identical)
  if (options.length < 4) {
    const nums = [...answer.matchAll(/-?\d+(?:\.\d+)?/g)];
    outer: for (const delta of [1, -1, 2, 3, -2]) {
      for (const hit of nums) {
        const v = Number(hit[0]) + delta;
        const t = answer.slice(0, hit.index) + fmt(v) + answer.slice(hit.index + hit[0].length);
        if (!options.includes(t)) options.push(t);
        if (options.length >= 4) break outer;
      }
    }
  }
  if (options.length < 4) throw new Error(`not enough distinct distractors for: ${stem}`);
  return [stem, options.slice(0, 4), 0, explain, flag];
}

export const u = (x, unit) => `${fmt(x)} ${unit}`;
