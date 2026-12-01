// Computed higher-math questions. Answers come from exact integer / fraction arithmetic in code.
import { fmt, mcq } from "./lib.mjs";

const out = {};
const add = (key, item) => (out[key] ??= []).push(item);
const r = String.raw;
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const frac = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? `${n}` : `${n}/${d}`; };
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const nCr = (n, k) => fact(n) / (fact(k) * fact(n - k));
const nPr = (n, k) => fact(n) / fact(n - k);
const sg = (n) => (n < 0 ? `(${n})` : `${n}`);

// ---------- Matrices and determinants ----------
const m2 = [[[1, 2], [3, 4]], [[2, 5], [1, 3]], [[3, -1], [2, 4]], [[4, 3], [2, 1]], [[5, 2], [-3, 1]], [[6, 4], [3, 2]], [[2, 7], [-1, 5]], [[0, 3], [4, 8]], [[7, 5], [2, 3]], [[-2, 4], [3, 6]]];
for (const [[a, b], [c, d]] of m2) {
  const det = a * d - b * c;
  add("higher-math/matrix-determinant/matrix-basics", mcq({
    stem: r`$\begin{vmatrix}${a}&${b}\\${c}&${d}\end{vmatrix}$ নির্ণায়কের মান কত?`,
    answer: String(det), wrong: [String(a * d + b * c), String(b * c - a * d), String(a * c - b * d)],
    explain: `$ad-bc=${sg(a)}\\times${sg(d)}-${sg(b)}\\times${sg(c)}=${det}$।`, flag: "e",
  }));
}
for (const [[[a, b], [c, d]], [[e, f], [g, h]]] of [[[[1, 2], [3, 4]], [[2, 0], [1, 3]]], [[[2, 1], [0, 3]], [[1, 4], [2, 1]]], [[[3, 2], [1, 0]], [[0, 1], [5, 2]]], [[[1, 0], [2, 3]], [[4, 2], [1, 1]]], [[[2, 3], [1, 4]], [[1, 1], [2, 0]]], [[[5, 1], [2, 2]], [[1, 3], [0, 2]]]]) {
  const p11 = a * e + b * g, p12 = a * f + b * h, p21 = c * e + d * g, p22 = c * f + d * h;
  add("higher-math/matrix-determinant/matrix-basics", mcq({
    stem: r`$A=\begin{pmatrix}${a}&${b}\\${c}&${d}\end{pmatrix}$, $B=\begin{pmatrix}${e}&${f}\\${g}&${h}\end{pmatrix}$ হলে $AB$ ম্যাট্রিক্সের প্রথম সারি-প্রথম কলামের (উপাদান $(1,1)$) মান কত?`,
    answer: String(p11), wrong: [String(a * e + c * f), String(a * e), String(a * f + b * g)],
    explain: `$(AB)_{11}=a\\cdot e+b\\cdot g=${a}\\times${e}+${b}\\times${g}=${p11}$।`, flag: "m",
  }));
  void p12; void p21; void p22;
}
for (const [a, b, c] of [[[1, 2, 3], [0, 1, 4], [5, 6, 0]], [[2, 0, 1], [1, 3, 2], [1, 1, 1]], [[1, 1, 1], [1, 2, 3], [1, 3, 6]], [[3, 0, 0], [0, 2, 0], [0, 0, 5]], [[2, 1, 0], [0, 3, 1], [1, 0, 2]]]) {
  const d = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  add("higher-math/matrix-determinant/matrix-basics", mcq({
    stem: r`$\begin{vmatrix}${a[0]}&${a[1]}&${a[2]}\\${b[0]}&${b[1]}&${b[2]}\\${c[0]}&${c[1]}&${c[2]}\end{vmatrix}$ নির্ণায়কের মান কত?`,
    answer: String(d), wrong: [String(-d === d ? d + 3 : -d), String(d + 2), String(d - 3)],
    explain: `প্রথম সারি ধরে বিস্তার: $${a[0]}(${b[1]}\\cdot${c[2]}-${b[2]}\\cdot${c[1]})-${a[1]}(${b[0]}\\cdot${c[2]}-${b[2]}\\cdot${c[0]})+${a[2]}(${b[0]}\\cdot${c[1]}-${b[1]}\\cdot${c[0]})=${d}$।`, flag: "h",
  }));
}
for (const [m, n, k] of [[2, 3, 2], [3, 2, 4], [4, 3, 1], [2, 2, 3], [3, 4, 2], [1, 3, 3]]) {
  add("higher-math/matrix-determinant/matrix-basics", mcq({
    stem: `$A$ ম্যাট্রিক্সের ক্রম $${m}\\times${n}$ এবং $B$ ম্যাট্রিক্সের ক্রম $${n}\\times${k}$ হলে $AB$-এর ক্রম কত?`,
    answer: `$${m}\\times${k}$`, wrong: [`$${n}\\times${n}$`, `$${m}\\times${n}$`, `$${k}\\times${m}$`, `$${n}\\times${k}$`, `$${m}\\times${m}$`, `$${k}\\times${k}$`, `$${n}\\times${m}$`].filter((x) => x !== `$${m}\\times${k}$`),
    explain: `$(m\\times n)(n\\times k)$ গুণফলের ক্রম $m\\times k=${m}\\times${k}$।`, flag: "m",
  }));
}

// ---------- Vectors (3-D) ----------
const vt = [[1, 2, 2, 3], [2, 3, 6, 7], [4, 4, 7, 9], [2, 6, 9, 11], [1, 4, 8, 9], [6, 6, 7, 11], [3, 4, 12, 13], [2, 10, 11, 15]];
for (const [x, y, z, m] of vt) {
  add("higher-math/vectors/vector-operations", mcq({
    stem: r`$\vec{a}=${x}\hat{i}+${y}\hat{j}+${z}\hat{k}$ হলে $|\vec{a}|$ কত?`,
    answer: String(m), wrong: [String(x + y + z), String(x * x + y * y + z * z), String(m + 1)],
    explain: `$|\\vec{a}|=\\sqrt{${x}^2+${y}^2+${z}^2}=\\sqrt{${x * x + y * y + z * z}}=${m}$।`, flag: "m",
  }));
}
for (const [a, b] of [[[1, 2, 3], [4, 5, 6]], [[2, -1, 3], [1, 4, 2]], [[3, 0, -2], [5, 1, 4]], [[1, 1, 1], [2, 3, 4]], [[4, -2, 1], [1, 2, -3]], [[2, 2, 2], [3, -1, 1]], [[0, 5, 3], [2, 2, 2]], [[6, 1, -1], [1, 3, 2]]]) {
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  add("higher-math/vectors/vector-operations", mcq({
    stem: r`$\vec{a}=(${a.join(",")})$ ও $\vec{b}=(${b.join(",")})$ হলে $\vec{a}\cdot\vec{b}$ কত?`,
    answer: String(d), wrong: [String(a[0] * b[1] + a[1] * b[2] + a[2] * b[0]), String(d + 2), String(-d === d ? d + 5 : -d)],
    explain: `$\\vec{a}\\cdot\\vec{b}=${a[0]}\\cdot${sg(b[0])}+${a[1]}\\cdot${sg(b[1])}+${a[2]}\\cdot${sg(b[2])}=${d}$।`, flag: "m",
  }));
}
for (const [a1, a2, b1, b2] of [[1, 2, 3, 4], [2, 3, 1, 5], [4, 1, 2, 3], [3, 3, 1, 2], [5, 2, 3, 1], [2, 6, 4, 3]]) {
  const z = Math.abs(a1 * b2 - a2 * b1);
  add("higher-math/vectors/vector-operations", mcq({
    stem: r`$\vec{a}=${a1}\hat{i}+${a2}\hat{j}$ ও $\vec{b}=${b1}\hat{i}+${b2}\hat{j}$ ভেক্টর দ্বারা গঠিত সামান্তরিকের ক্ষেত্রফল কত?`,
    answer: String(z), wrong: [String(a1 * b1 + a2 * b2), String(a1 * b2 + a2 * b1), String(z * 2)].map((v) => (v === String(z) ? String(z + 3) : v)),
    explain: `ক্ষেত্রফল $=|\\vec{a}\\times\\vec{b}|=|a_1b_2-a_2b_1|=|${a1}\\times${b2}-${a2}\\times${b1}|=${z}$।`, flag: "h",
  }));
}

// ---------- Straight lines ----------
for (const [x1, y1, x2, y2] of [[1, 2, 3, 6], [2, 3, 4, 7], [0, 1, 2, 7], [1, 5, 4, 2], [-1, 2, 1, 6], [2, 8, 5, 2], [3, 1, 6, 10], [1, 1, 5, 9]]) {
  const m = (y2 - y1) / (x2 - x1);
  add("higher-math/straight-line/slope-distance", mcq({
    stem: `$(${x1},${y1})$ ও $(${x2},${y2})$ বিন্দুগামী সরলরেখার ঢাল কত?`,
    answer: fmt(m), wrong: [fmt(1 / m), fmt(-m), fmt((x2 - x1) / (y1 - y2))].map((v) => (v === fmt(m) ? fmt(m + 1) : v)),
    explain: `ঢাল $=\\dfrac{y_2-y_1}{x_2-x_1}=\\dfrac{${y2}-${sg(y1)}}{${x2}-${sg(x1)}}=${fmt(m)}$।`, flag: "e",
  }));
}
for (const [dx, dy, d] of [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]) {
  add("higher-math/straight-line/slope-distance", mcq({
    stem: `$(1,2)$ ও $(${1 + dx},${2 + dy})$ বিন্দুর মধ্যবর্তী দূরত্ব কত?`,
    answer: String(d), wrong: [String(dx + dy), String(dx * dx + dy * dy), String(d + 1)],
    explain: `দূরত্ব $=\\sqrt{(${dx})^2+(${dy})^2}=\\sqrt{${dx * dx + dy * dy}}=${d}$।`, flag: "m",
  }));
}
for (const [x1, y1, x2, y2] of [[2, 4, 6, 8], [1, 3, 5, 9], [0, 0, 8, 6], [-2, 4, 4, 2], [3, 7, 9, 1], [4, 6, 10, 12]]) {
  add("higher-math/straight-line/slope-distance", mcq({
    stem: `$(${x1},${y1})$ ও $(${x2},${y2})$ বিন্দু দুটির সংযোজক রেখাংশের মধ্যবিন্দু কোনটি?`,
    answer: `$(${(x1 + x2) / 2},${(y1 + y2) / 2})$`, wrong: [`$(${x1 + x2},${y1 + y2})$`, `$(${(x2 - x1) / 2},${(y2 - y1) / 2})$`, `$(${(y1 + y2) / 2},${(x1 + x2) / 2})$`],
    explain: `মধ্যবিন্দু $=\\left(\\dfrac{x_1+x_2}{2},\\dfrac{y_1+y_2}{2}\\right)=(${(x1 + x2) / 2},${(y1 + y2) / 2})$।`, flag: "e",
  }));
}
for (const [a, b, c, x0, y0] of [[3, 4, -10, 2, 1], [3, 4, 5, 1, 1], [5, 12, 13, 0, 0], [3, 4, -5, 0, 0], [6, 8, 20, 1, 2], [8, 15, -17, 1, 1]]) {
  const num = Math.abs(a * x0 + b * y0 + c), den = Math.sqrt(a * a + b * b);
  add("higher-math/straight-line/slope-distance", mcq({
    stem: `$(${x0},${y0})$ বিন্দু থেকে $${a}x+${b}y${c < 0 ? c : "+" + c}=0$ রেখার দূরত্ব কত?`,
    answer: fmt(num / den), wrong: [fmt(num), fmt(num / (a + b)), fmt(num * den)].map((v) => (v === fmt(num / den) ? fmt(num / den + 2) : v)),
    explain: `দূরত্ব $=\\dfrac{|ax_0+by_0+c|}{\\sqrt{a^2+b^2}}=\\dfrac{|${a}(${x0})+${b}(${y0})${c < 0 ? c : "+" + c}|}{\\sqrt{${a * a + b * b}}}=\\dfrac{${num}}{${fmt(den)}}=${fmt(num / den)}$।`, flag: "h",
  }));
}
for (const m of [2, 3, -2, 4, -3, 5, 0.5, -0.5]) {
  add("higher-math/straight-line/slope-distance", mcq({
    stem: `কোনো সরলরেখার ঢাল ${m} হলে এর উপর লম্ব রেখার ঢাল কত?`,
    answer: fmt(-1 / m), wrong: [fmt(m), fmt(1 / m), fmt(-m)],
    explain: `লম্ব রেখাদ্বয়ের ঢালের গুণফল $-1$; তাই লম্ব রেখার ঢাল $=-\\dfrac{1}{${m}}=${fmt(-1 / m)}$।`, flag: "m",
  }));
}

// ---------- Circle ----------
for (const R of [2, 3, 4, 5, 6, 7, 8, 10, 12]) {
  add("higher-math/circle/circle-equation", mcq({
    stem: `$x^2+y^2=${R * R}$ বৃত্তের ব্যাসার্ধ কত?`,
    answer: String(R), wrong: [String(R * R), String(R * 2), String(R + 1)],
    explain: `$x^2+y^2=r^2$ থেকে $r=\\sqrt{${R * R}}=${R}$।`, flag: "e",
  }));
}
for (const [h, k, R] of [[1, 2, 3], [-2, 3, 4], [3, -1, 5], [0, 4, 2], [-1, -2, 6], [2, 2, 1], [4, -3, 7], [-3, 0, 5]]) {
  add("higher-math/circle/circle-equation", mcq({
    stem: `$(x${h < 0 ? "+" + -h : "-" + h})^2+(y${k < 0 ? "+" + -k : "-" + k})^2=${R * R}$ বৃত্তের কেন্দ্র ও ব্যাসার্ধ কত?`,
    answer: `কেন্দ্র $(${h},${k})$, ব্যাসার্ধ ${R}`, wrong: [`কেন্দ্র $(${-h},${-k})$, ব্যাসার্ধ ${R}`, `কেন্দ্র $(${h},${k})$, ব্যাসার্ধ ${R * R}`, `কেন্দ্র $(${k},${h})$, ব্যাসার্ধ ${R}`].map((v, i) => (h === 0 && i === 0 ? `কেন্দ্র $(0,${-k})$, ব্যাসার্ধ ${R}` : v)),
    explain: `$(x-h)^2+(y-k)^2=r^2$ আকারের সাথে মিলিয়ে কেন্দ্র $(${h},${k})$ এবং $r=\\sqrt{${R * R}}=${R}$।`, flag: "m",
  }));
}
for (const [g, f, c, R] of [[-3, -4, 0, 5], [1, 2, -20, 5], [-2, -1, -4, 3], [0, -2, -5, 3], [-1, -3, -6, 4], [2, 3, -12, 5], [-4, 0, -9, 5], [3, -4, -11, 6]]) {
  add("higher-math/circle/circle-equation", mcq({
    stem: `$x^2+y^2${2 * g < 0 ? "" : "+"}${2 * g}x${2 * f < 0 ? "" : "+"}${2 * f}y${c < 0 ? "" : "+"}${c}=0$ বৃত্তের ব্যাসার্ধ কত?`.replace("+0x", "").replace("+0y", ""),
    answer: String(R), wrong: [String(R * R), String(R + 1), String(g * g + f * f)].map((v) => (v === String(R) ? String(R + 2) : v)),
    explain: `$g=${g},\\ f=${f},\\ c=${c}$; $r=\\sqrt{g^2+f^2-c}=\\sqrt{${g * g}+${f * f}-(${c})}=\\sqrt{${R * R}}=${R}$।`, flag: "h",
  }));
}

// ---------- Permutation and combination ----------
for (const [n, k] of [[5, 2], [6, 3], [7, 2], [8, 3], [9, 4], [10, 3], [6, 2], [7, 4], [8, 5], [10, 4]]) {
  add("higher-math/permutation-combination/pc-basics", mcq({
    stem: `$^{${n}}C_{${k}}$ এর মান কত?`,
    answer: String(nCr(n, k)), wrong: [String(nPr(n, k)), String(nCr(n, k) + n), String(nCr(n, k) * 2)],
    explain: `$^nC_r=\\dfrac{n!}{r!(n-r)!}=\\dfrac{${n}!}{${k}!\\,${n - k}!}=${nCr(n, k)}$।`, flag: "m",
  }));
  add("higher-math/permutation-combination/pc-basics", mcq({
    stem: `$^{${n}}P_{${k}}$ এর মান কত?`,
    answer: String(nPr(n, k)), wrong: [String(nCr(n, k)), String(nPr(n, k) + n), String(nPr(n, k) * 2)],
    explain: `$^nP_r=\\dfrac{n!}{(n-r)!}=\\dfrac{${n}!}{${n - k}!}=${nPr(n, k)}$।`, flag: "m",
  }));
}
for (const n of [4, 5, 6, 7, 8]) {
  add("higher-math/permutation-combination/pc-basics", mcq({
    stem: `${n}টি ভিন্ন বস্তুকে একসারিতে কত উপায়ে সাজানো যায়?`,
    answer: String(fact(n)), wrong: [String(n * n), String(fact(n - 1)), String(fact(n) / 2)],
    explain: `$${n}!=${fact(n)}$ উপায়ে।`, flag: "e",
  }));
}
for (const [w, mult] of [["BANANA", [3, 2]], ["APPLE", [2]], ["LETTER", [2, 2]], ["SUCCESS", [3, 2]], ["MISSISSIPPI", [4, 4, 2]], ["COMMITTEE", [2, 2, 2]], ["BOOK", [2]], ["PEPPER", [3, 2]]]) {
  const n = w.length;
  const ans = fact(n) / mult.reduce((p, m) => p * fact(m), 1);
  add("higher-math/permutation-combination/pc-basics", mcq({
    stem: `${w} শব্দের অক্ষরগুলো দিয়ে কয়টি ভিন্ন বিন্যাস সম্ভব?`,
    answer: String(ans), wrong: [String(fact(n)), String(ans * 2), String(fact(n) / mult[0])].map((v, i) => (i === 2 && v === String(ans) ? String(ans + 10) : v)),
    explain: `মোট অক্ষর ${n}টি; পুনরাবৃত্ত অক্ষরগুলোর জন্য ভাগ: $\\dfrac{${n}!}{${mult.map((m) => `${m}!`).join("\\,")}}=${ans}$।`, flag: "h",
  }));
}
for (const [men, women, a, b] of [[5, 4, 3, 2], [6, 3, 2, 2], [4, 5, 2, 3], [7, 4, 3, 1], [6, 5, 4, 2], [5, 3, 2, 1]]) {
  const ans = nCr(men, a) * nCr(women, b);
  add("higher-math/permutation-combination/pc-basics", mcq({
    stem: `${men} জন পুরুষ ও ${women} জন মহিলা থেকে ${a} জন পুরুষ ও ${b} জন মহিলা নিয়ে কতভাবে কমিটি গঠন করা যায়?`,
    answer: String(ans), wrong: [String(nCr(men + women, a + b)), String(nCr(men, a) + nCr(women, b)), String(ans * 2)],
    explain: `$^{${men}}C_{${a}}\\times{}^{${women}}C_{${b}}=${nCr(men, a)}\\times${nCr(women, b)}=${ans}$।`, flag: "h",
  }));
}

// ---------- Trigonometry ----------
for (const [a, b, c] of [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]) {
  add("higher-math/trigonometry/trig-identities", mcq({
    stem: `$\\theta$ সূক্ষ্মকোণ এবং $\\sin\\theta=\\dfrac{${a}}{${c}}$ হলে $\\cos\\theta$ কত?`,
    answer: frac(b, c), wrong: [frac(a, b), frac(c, b), frac(b, a)],
    explain: `$\\cos\\theta=\\sqrt{1-\\sin^2\\theta}=\\sqrt{1-\\dfrac{${a * a}}{${c * c}}}=\\dfrac{${b}}{${c}}$।`, flag: "m",
  }));
  add("higher-math/trigonometry/trig-identities", mcq({
    stem: `$\\theta$ সূক্ষ্মকোণ এবং $\\sin\\theta=\\dfrac{${a}}{${c}}$ হলে $\\tan\\theta$ কত?`,
    answer: frac(a, b), wrong: [frac(b, a), frac(a, c), frac(b, c)],
    explain: `$\\cos\\theta=\\dfrac{${b}}{${c}}$; $\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}=\\dfrac{${a}}{${b}}$।`, flag: "m",
  }));
  add("higher-math/trigonometry/trig-identities", mcq({
    stem: `$\\theta$ সূক্ষ্মকোণ এবং $\\sin\\theta=\\dfrac{${a}}{${c}}$ হলে $\\sin2\\theta$ কত?`,
    answer: frac(2 * a * b, c * c), wrong: [frac(2 * a, c), frac(b * b - a * a, c * c), frac(a * b, c * c)],
    explain: `$\\sin2\\theta=2\\sin\\theta\\cos\\theta=2\\times\\dfrac{${a}}{${c}}\\times\\dfrac{${b}}{${c}}=\\dfrac{${2 * a * b}}{${c * c}}$ (লঘিষ্ঠ আকারে ${frac(2 * a * b, c * c)})।`, flag: "h",
  }));
  add("higher-math/trigonometry/trig-identities", mcq({
    stem: `$\\theta$ সূক্ষ্মকোণ এবং $\\sin\\theta=\\dfrac{${a}}{${c}}$ হলে $\\cos2\\theta$ কত?`,
    answer: frac(b * b - a * a, c * c), wrong: [frac(2 * a * b, c * c), frac(a * a - b * b, c * c), frac(b, c)],
    explain: `$\\cos2\\theta=\\cos^2\\theta-\\sin^2\\theta=\\dfrac{${b * b}-${a * a}}{${c * c}}=\\dfrac{${b * b - a * a}}{${c * c}}$ (${frac(b * b - a * a, c * c)})।`, flag: "h",
  }));
}
const tv = { "\\sin30^\\circ": 0.5, "\\cos60^\\circ": 0.5, "\\sin90^\\circ": 1, "\\cos0^\\circ": 1, "\\tan45^\\circ": 1, "\\cos90^\\circ": 0, "\\sin0^\\circ": 0 };
const tk = Object.keys(tv);
for (const [i, j, p, q] of [[0, 1, 1, 1], [2, 3, 1, 1], [4, 0, 2, 1], [0, 2, 3, 1], [1, 5, 2, 4], [3, 6, 5, 2], [2, 4, 1, 3], [0, 3, 4, 1], [1, 2, 2, 2], [4, 6, 3, 2], [0, 5, 6, 1], [2, 1, 2, 3]]) {
  const v = p * tv[tk[i]] + q * tv[tk[j]];
  add("higher-math/trigonometry/trig-identities", mcq({
    stem: `$${p === 1 ? "" : p}${tk[i]}+${q === 1 ? "" : q}${tk[j]}$ এর মান কত?`,
    answer: fmt(v), wrong: [fmt(v + 1), fmt(v * 2 || 3), fmt(v / 2 || 0.5)].map((x) => (x === fmt(v) ? fmt(v + 4) : x)),
    explain: `$${tk[i]}=${tv[tk[i]]}$, $${tk[j]}=${tv[tk[j]]}$; মান $=${p}\\times${tv[tk[i]]}+${q}\\times${tv[tk[j]]}=${fmt(v)}$।`, flag: "m",
  }));
}

// ---------- Differentiation ----------
for (const [a, n] of [[3, 2], [5, 3], [2, 4], [4, 5], [7, 2], [6, 3], [1, 6], [2, 7]]) {
  add("higher-math/differentiation/basic-derivatives", mcq({
    stem: `$\\dfrac{d}{dx}(${a === 1 ? "" : a}x^{${n}})$ এর মান কত?`,
    answer: `$${a * n === 1 ? "" : a * n}x^{${n - 1}}$`, wrong: [`$${a}x^{${n - 1}}$`, `$${a * n}x^{${n}}$`, `$${a * (n + 1)}x^{${n + 1}}$`],
    explain: `$\\dfrac{d}{dx}(ax^n)=anx^{n-1}=${a * n}x^{${n - 1}}$।`, flag: "e",
  }));
}
for (const [a, b, k] of [[1, 3, 2], [2, 5, 1], [3, -4, 2], [1, -6, 5], [4, 0, 3], [2, 1, -1], [5, -2, 1], [3, 7, 2]]) {
  const v = 2 * a * k + b;
  add("higher-math/differentiation/basic-derivatives", mcq({
    stem: `$f(x)=${a === 1 ? "" : a}x^2${b < 0 ? "" : "+"}${b}x$ হলে $f'(${k})$ কত?`,
    answer: String(v), wrong: [String(a * k * k + b * k), String(2 * a * k), String(a * k + b)],
    explain: `$f'(x)=${2 * a}x${b < 0 ? "" : "+"}${b}$; $f'(${k})=${2 * a}\\times${sg(k)}${b < 0 ? "" : "+"}${b}=${v}$।`, flag: "m",
  }));
}
for (const a of [2, 3, 5, 4, -1, -2]) {
  add("higher-math/differentiation/basic-derivatives", mcq({
    stem: `$\\dfrac{d}{dx}\\left(e^{${a}x}\\right)$ এর মান কত?`,
    answer: `$${a}e^{${a}x}$`, wrong: [`$e^{${a}x}$`, `$${a}xe^{${a - 1}}$`, `$\\dfrac{e^{${a}x}}{${a}}$`],
    explain: `চেইন রুল: $\\dfrac{d}{dx}e^{ax}=ae^{ax}$।`, flag: "m",
  }));
}
for (const [p, q] of [[3, 5], [2, 1], [4, 7], [5, 0], [1, 10], [6, 20], [2, 8], [3, 2]]) {
  add("higher-math/differentiation/basic-derivatives", mcq({
    stem: `$y=x^2-${2 * p}x+${q}$ এর সর্বনিম্ন মান কত?`,
    answer: String(q - p * p), wrong: [String(q), String(q + p * p), String(p)].map((v) => (v === String(q - p * p) ? String(q - p * p + 3) : v)),
    explain: `$\\dfrac{dy}{dx}=2x-${2 * p}=0$ ⇒ $x=${p}$; সর্বনিম্ন মান $y=${p * p}-${2 * p * p}+${q}=${q - p * p}$ (কারণ $\\dfrac{d^2y}{dx^2}=2>0$)।`, flag: "h",
  }));
}

// ---------- Integration ----------
for (const [a, n] of [[6, 2], [4, 3], [10, 4], [3, 2], [8, 3], [5, 4], [12, 5], [2, 1]]) {
  add("higher-math/integration/basic-integrals", mcq({
    stem: `$\\int ${a}x^{${n}}\\,dx$ এর মান কত?`,
    answer: `$${a % (n + 1) === 0 ? (a / (n + 1) === 1 ? "" : a / (n + 1)) : `\\dfrac{${a}}{${n + 1}}`}x^{${n + 1}}+C$`,
    wrong: [`$${a * (n + 1)}x^{${n + 1}}+C$`, `$${a}x^{${n - 1}}+C$`, `$${a * n}x^{${n - 1}}+C$`],
    explain: `$\\int ax^n\\,dx=\\dfrac{a}{n+1}x^{n+1}+C$।`, flag: "m",
  }));
}
for (const [k, n] of [[2, 1], [3, 2], [2, 3], [1, 4], [4, 1], [3, 1], [2, 2], [5, 1]]) {
  const v = Math.pow(k, n + 1) / (n + 1);
  add("higher-math/integration/basic-integrals", mcq({
    stem: `$\\int_0^{${k}} x^{${n}}\\,dx$ এর মান কত?`,
    answer: frac(Math.pow(k, n + 1), n + 1), wrong: [fmt(Math.pow(k, n)), frac(Math.pow(k, n + 1), n), fmt(Math.pow(k, n + 1))].map((x) => (x === frac(Math.pow(k, n + 1), n + 1) ? String(v + 7) : x)),
    explain: `$\\left[\\dfrac{x^{${n + 1}}}{${n + 1}}\\right]_0^{${k}}=\\dfrac{${k}^{${n + 1}}}{${n + 1}}=${frac(Math.pow(k, n + 1), n + 1)}$।`, flag: "m",
  }));
}
for (const [a, b, k] of [[2, 3, 1], [4, 1, 2], [6, 2, 3], [2, 5, 2], [8, 0, 1], [3, 4, 2], [2, 1, 4], [10, 2, 1]]) {
  const v = (a * k * k) / 2 + b * k;
  add("higher-math/integration/basic-integrals", mcq({
    stem: `$\\int_0^{${k}} (${a}x+${b})\\,dx$ এর মান কত?`,
    answer: fmt(v), wrong: [fmt(a * k + b), fmt(a * k * k + b * k), fmt(v + k)],
    explain: `$\\left[${a / 2}x^2+${b}x\\right]_0^{${k}}=${a / 2}\\times${k * k}+${b}\\times${k}=${fmt(v)}$।`, flag: "h",
  }));
}

// ---------- Complex numbers ----------
for (const n of [3, 5, 6, 7, 10, 11, 14, 22, 25, 100]) {
  const ans = ["1", "i", "-1", "-i"][n % 4];
  add("higher-math/complex-numbers/complex-basics", mcq({
    stem: `$i^{${n}}$ এর মান কত?`,
    answer: `$${ans}$`, wrong: ["$1$", "$i$", "$-1$", "$-i$"].filter((x) => x !== `$${ans}$`),
    explain: `$i^4=1$; ${n} = 4×${Math.floor(n / 4)} + ${n % 4}, তাই $i^{${n}}=i^{${n % 4}}=${ans}$।`, flag: "m",
  }));
}
for (const [a, b, c, d] of [[1, 2, 3, 4], [2, 3, 1, -1], [3, 1, 2, 2], [4, -1, 1, 3], [2, 2, 2, -2], [1, 1, 1, 1], [5, 2, 1, 1], [3, -2, 2, 5]]) {
  const re = a * c - b * d, im = a * d + b * c;
  const show = (x, y) => `$${x}${y < 0 ? "-" : "+"}${Math.abs(y)}i$`;
  add("higher-math/complex-numbers/complex-basics", mcq({
    stem: `$(${a}${b < 0 ? "-" : "+"}${Math.abs(b)}i)(${c}${d < 0 ? "-" : "+"}${Math.abs(d)}i)$ এর গুণফল কত?`,
    answer: show(re, im), wrong: [show(a * c + b * d, a * d - b * c), show(a * c, b * d), show(re, -im)].map((v) => (v === show(re, im) ? show(re + 1, im) : v)),
    explain: `$(a+bi)(c+di)=(ac-bd)+(ad+bc)i=(${a * c}-${sg(b * d)})+(${a * d}+${sg(b * c)})i=${re}${im < 0 ? "" : "+"}${im}i$।`, flag: "h",
  }));
}
for (const [a, b, m] of [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [20, 21, 29]]) {
  add("higher-math/complex-numbers/complex-basics", mcq({
    stem: `$|${a}+${b}i|$ এর মান কত?`,
    answer: String(m), wrong: [String(a + b), String(a * a + b * b), String(m + 1)],
    explain: `$|a+bi|=\\sqrt{a^2+b^2}=\\sqrt{${a * a}+${b * b}}=${m}$।`, flag: "m",
  }));
}

// ---------- Binomial expansion ----------
for (const [n, k] of [[5, 2], [6, 3], [7, 2], [8, 3], [10, 2], [9, 4], [6, 2], [7, 3]]) {
  add("higher-math/binomial-expansion/binomial-basics", mcq({
    stem: `$(1+x)^{${n}}$ এর বিস্তৃতিতে $x^{${k}}$ এর সহগ কত?`,
    answer: String(nCr(n, k)), wrong: [String(nPr(n, k)), String(nCr(n, k) + n), String(nCr(n, k - 1))].map((v) => (v === String(nCr(n, k)) ? String(nCr(n, k) + 7) : v)),
    explain: `সহগ $=\\ ^{${n}}C_{${k}}=${nCr(n, k)}$।`, flag: "m",
  }));
}
for (const [n, k, c] of [[4, 2, 2], [5, 2, 2], [5, 3, 2], [6, 2, 3], [4, 3, 3], [5, 1, 3], [6, 3, 2], [7, 2, 2]]) {
  const ans = nCr(n, k) * Math.pow(c, k);
  add("higher-math/binomial-expansion/binomial-basics", mcq({
    stem: `$(1+${c}x)^{${n}}$ এর বিস্তৃতিতে $x^{${k}}$ এর সহগ কত?`,
    answer: String(ans), wrong: [String(nCr(n, k)), String(nCr(n, k) * c), String(nCr(n, k) * Math.pow(c, k + 1))],
    explain: `সহগ $=\\ ^{${n}}C_{${k}}\\times${c}^{${k}}=${nCr(n, k)}\\times${Math.pow(c, k)}=${ans}$।`, flag: "h",
  }));
}
for (const n of [3, 4, 5, 6, 8, 10, 12]) {
  add("higher-math/binomial-expansion/binomial-basics", mcq({
    stem: `$(1+x)^{${n}}$ এর বিস্তৃতির সবগুলো সহগের যোগফল কত?`,
    answer: String(Math.pow(2, n)), wrong: [String(n + 1), String(n * n), String(Math.pow(2, n - 1))],
    explain: `$x=1$ বসিয়ে যোগফল $=(1+1)^{${n}}=2^{${n}}=${Math.pow(2, n)}$।`, flag: "m",
  }));
}

export const mathGenerated = out;
