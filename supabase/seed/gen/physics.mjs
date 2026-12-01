// Computed physics questions (HSC level). Each answer is calculated from the formula named in the explanation.
import { fmt, mcq, u } from "./lib.mjs";

const out = {};
const add = (key, item) => (out[key] ??= []).push(item);

// ---------------- Vectors ----------------
const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [20, 21, 29], [12, 16, 20]];
for (const [a, b, r] of triples) {
  add("physics/vectors/scalar-vector-basics", mcq({
    stem: `পরস্পর লম্বভাবে ক্রিয়াশীল ${a} N ও ${b} N বলের লব্ধির মান কত?`,
    answer: u(r, "N"), wrong: [u(a + b, "N"), u(Math.abs(b - a), "N"), u(a * b, "N")],
    explain: `লম্ব ভেক্টরের লব্ধি $R=\\sqrt{A^2+B^2}=\\sqrt{${a}^2+${b}^2}=\\sqrt{${a * a + b * b}}=${r}$ N।`, flag: "m",
  }));
}
for (const a of [4, 6, 8, 10, 12, 15, 20]) {
  add("physics/vectors/scalar-vector-basics", mcq({
    stem: `দুটি সমান বল (প্রতিটি ${a} N) পরস্পর $60^\\circ$ কোণে ক্রিয়া করলে লব্ধির মান কত?`,
    answer: `${a}√3 N`, wrong: [u(2 * a, "N"), u(a, "N"), `${a}√2 N`],
    explain: `$R=\\sqrt{A^2+B^2+2AB\\cos60^\\circ}=\\sqrt{${a}^2+${a}^2+${a}^2}=${a}\\sqrt{3}$ N।`, flag: "h",
  }));
}
for (const f of [10, 20, 30, 40, 50, 60, 80, 100]) {
  add("physics/vectors/scalar-vector-basics", mcq({
    stem: `${f} N মানের একটি বল অনুভূমিকের সাথে $60^\\circ$ কোণে ক্রিয়া করছে। এর অনুভূমিক উপাংশ কত?`,
    answer: u(f / 2, "N"), wrong: [`${f / 2}√3 N`, u(f, "N"), u(2 * f, "N")],
    explain: `অনুভূমিক উপাংশ $F\\cos60^\\circ=${f}\\times\\tfrac12=${f / 2}$ N।`, flag: "m",
  }));
}
const dotSets = [[2, 3, 4, 1], [1, 2, 3, 4], [3, -1, 2, 5], [4, 0, 1, 7], [-2, 5, 3, 2], [5, 5, 1, -1], [6, 2, -3, 4], [2, 2, 2, 2], [7, -3, 1, 2], [1, 1, 5, 9]];
for (const [a1, a2, b1, b2] of dotSets) {
  const ans = a1 * b1 + a2 * b2;
  const sg = (n) => (n < 0 ? `(${n})` : `${n}`);
  add("physics/vectors/dot-cross-product", mcq({
    stem: `$\\vec{A}=${a1}\\hat{i}+${a2 < 0 ? `(${a2})` : a2}\\hat{j}$ এবং $\\vec{B}=${b1}\\hat{i}+${b2 < 0 ? `(${b2})` : b2}\\hat{j}$ হলে $\\vec{A}\\cdot\\vec{B}$ কত?`,
    answer: String(ans), wrong: [String(a1 * b2 + a2 * b1), String(a1 * b1 - a2 * b2), String(a1 + a2 + b1 + b2)],
    explain: `$\\vec{A}\\cdot\\vec{B}=a_1b_1+a_2b_2=${sg(a1)}\\times${sg(b1)}+${sg(a2)}\\times${sg(b2)}=${ans}$।`, flag: "m",
  }));
}
for (const [A, B, th, s] of [[4, 5, 30, 0.5], [6, 8, 30, 0.5], [10, 3, 30, 0.5], [7, 2, 90, 1], [5, 5, 90, 1], [9, 4, 30, 0.5], [12, 5, 90, 1], [8, 6, 30, 0.5]]) {
  const ans = A * B * s;
  add("physics/vectors/dot-cross-product", mcq({
    stem: `$|\\vec{A}|=${A}$, $|\\vec{B}|=${B}$ এবং মধ্যবর্তী কোণ $${th}^\\circ$ হলে $|\\vec{A}\\times\\vec{B}|$ কত?`,
    answer: fmt(ans), wrong: [th === 90 ? "0" : fmt(A * B), fmt(A * B * (th === 30 ? Math.sqrt(3) / 2 : 0.5)), fmt(A + B)],
    explain: `$|\\vec{A}\\times\\vec{B}|=AB\\sin\\theta=${A}\\times${B}\\times\\sin${th}^\\circ=${fmt(ans)}$।`, flag: "m",
  }));
}

// ---------------- Newtonian mechanics ----------------
for (const [F, m] of [[20, 5], [30, 6], [48, 8], [100, 20], [36, 9], [60, 12], [150, 30], [72, 8]]) {
  const a = F / m;
  add("physics/newtonian-mechanics/laws-of-motion", mcq({
    stem: `${m} kg ভরের একটি বস্তুর ওপর ${F} N বল প্রযুক্ত হলে এর ত্বরণ কত?`,
    answer: u(a, "m/s²"), wrong: [u(F * m, "m/s²"), u(m / F, "m/s²"), u(F + m, "m/s²")],
    explain: `$a=F/m=${F}/${m}=${fmt(a)}$ m/s²।`, flag: "e",
  }));
}
for (const [m, a] of [[4, 3], [10, 2.5], [6, 5], [8, 4], [2, 9], [12, 3], [5, 7], [20, 1.5]]) {
  const F = m * a;
  add("physics/newtonian-mechanics/laws-of-motion", mcq({
    stem: `${m} kg ভরের বস্তুকে ${a} m/s² ত্বরণ দিতে কত বল প্রয়োজন?`,
    answer: u(F, "N"), wrong: [u(m / a, "N"), u(a / m, "N"), u(m + a, "N")],
    explain: `$F=ma=${m}\\times${a}=${fmt(F)}$ N।`, flag: "e",
  }));
}
for (const [m, mu] of [[10, 0.2], [20, 0.25], [5, 0.5], [40, 0.3], [25, 0.4], [15, 0.2], [30, 0.1], [8, 0.5]]) {
  const f = mu * m * 10;
  add("physics/newtonian-mechanics/laws-of-motion", mcq({
    stem: `অনুভূমিক তলে রাখা ${m} kg ভরের বস্তুর ও তলের মধ্যে ঘর্ষণ গুণাঙ্ক ${mu}। ঘর্ষণ বল কত? ($g=10$ m/s² ধরো)`,
    answer: u(f, "N"), wrong: [u(m * 10, "N"), u(mu * m, "N"), u(f * 2, "N")],
    explain: `ঘর্ষণ বল $f=\\mu N=\\mu mg=${mu}\\times${m}\\times10=${fmt(f)}$ N।`, flag: "m",
  }));
}
for (const [m, v] of [[2, 5], [3, 8], [5, 4], [10, 3], [4, 12], [0.5, 20], [6, 7], [1.5, 10]]) {
  const p = m * v;
  add("physics/newtonian-mechanics/momentum-impulse", mcq({
    stem: `${m} kg ভরের একটি বস্তু ${v} m/s বেগে চলছে। এর ভরবেগ কত?`,
    answer: u(p, "kg m/s"), wrong: [u(m / v, "kg m/s"), u(0.5 * m * v * v, "kg m/s"), u(m + v, "kg m/s")],
    explain: `ভরবেগ $p=mv=${m}\\times${v}=${fmt(p)}$ kg m/s।`, flag: "e",
  }));
}
for (const [F, t, m] of [[20, 3, 5], [10, 6, 4], [50, 2, 10], [30, 4, 6], [40, 5, 10], [15, 8, 6], [60, 3, 9], [24, 5, 8]]) {
  const dv = (F * t) / m;
  add("physics/newtonian-mechanics/momentum-impulse", mcq({
    stem: `${m} kg ভরের স্থির বস্তুর ওপর ${F} N বল ${t} s ধরে ক্রিয়া করলে বস্তুর বেগ কত হবে?`,
    answer: u(dv, "m/s"), wrong: [u(F * t * m, "m/s"), u(F / (m * t), "m/s"), u(F * t, "m/s")],
    explain: `ঘাত $Ft=m\\Delta v$ থেকে $v=\\dfrac{Ft}{m}=\\dfrac{${F}\\times${t}}{${m}}=${fmt(dv)}$ m/s।`, flag: "m",
  }));
}
for (const [M, m, v] of [[4, 0.02, 400], [5, 0.05, 300], [2, 0.01, 200], [10, 0.1, 500], [3, 0.03, 300], [6, 0.06, 200], [8, 0.04, 400], [5, 0.01, 500]]) {
  const r = (m * v) / M;
  add("physics/newtonian-mechanics/momentum-impulse", mcq({
    stem: `${M} kg ভরের একটি বন্দুক থেকে ${m} kg ভরের গুলি ${v} m/s বেগে ছোড়া হলো। বন্দুকের পশ্চাৎ বেগ কত?`,
    answer: u(r, "m/s"), wrong: [u(r * M, "m/s"), u(v / M, "m/s"), u((M * v) / m, "m/s")],
    explain: `ভরবেগের সংরক্ষণ: $Mv_g=mv$ ⇒ $v_g=\\dfrac{mv}{M}=\\dfrac{${m}\\times${v}}{${M}}=${fmt(r)}$ m/s।`, flag: "h",
  }));
}
for (const [m1, v1, m2] of [[2, 6, 4], [3, 8, 5], [4, 10, 6], [5, 9, 4], [6, 12, 6], [2, 15, 3], [1, 12, 5], [8, 5, 2]]) {
  const v = (m1 * v1) / (m1 + m2);
  add("physics/newtonian-mechanics/momentum-impulse", mcq({
    stem: `${m1} kg ভরের বস্তু ${v1} m/s বেগে এসে স্থির ${m2} kg ভরের বস্তুর সাথে সংঘর্ষে লেগে থাকে। সংযুক্ত বস্তুর বেগ কত?`,
    answer: u(v, "m/s"), wrong: [u(v1, "m/s"), u((m1 * v1) / m2, "m/s"), u(v1 / 2, "m/s")],
    explain: `ভরবেগের সংরক্ষণ: $m_1v_1=(m_1+m_2)v$ ⇒ $v=\\dfrac{${m1}\\times${v1}}{${m1}+${m2}}=${fmt(v)}$ m/s।`, flag: "h",
  }));
}

// ---------------- Work, energy, power ----------------
for (const [F, s, th] of [[10, 5, 0], [20, 4, 0], [50, 6, 60], [40, 5, 60], [30, 8, 90], [25, 10, 0], [60, 4, 60], [100, 2, 90]]) {
  const c = th === 0 ? 1 : th === 60 ? 0.5 : 0;
  const w = F * s * c;
  add("physics/work-energy-power/work-energy", mcq({
    stem: `${F} N বল সরণের সাথে $${th}^\\circ$ কোণে ক্রিয়া করে বস্তুকে ${s} m সরালে কৃতকাজ কত?`,
    answer: u(w, "J"), wrong: [u(F * s, "J") === u(w, "J") ? u(F * s * 2, "J") : u(F * s, "J"), u(F * s * (th === 60 ? 0.866 : 0.5), "J"), u(F / s, "J")],
    explain: `$W=Fs\\cos\\theta=${F}\\times${s}\\times\\cos${th}^\\circ=${fmt(w)}$ J।`, flag: "m",
  }));
}
for (const [m, v] of [[2, 4], [3, 6], [5, 10], [4, 5], [10, 3], [6, 8], [1, 20], [8, 5]]) {
  const k = 0.5 * m * v * v;
  add("physics/work-energy-power/work-energy", mcq({
    stem: `${m} kg ভরের একটি বস্তু ${v} m/s বেগে চলছে। এর গতিশক্তি কত?`,
    answer: u(k, "J"), wrong: [u(m * v, "J"), u(m * v * v, "J"), u(0.5 * m * v, "J")],
    explain: `$K=\\tfrac12mv^2=\\tfrac12\\times${m}\\times${v}^2=${fmt(k)}$ J।`, flag: "e",
  }));
}
for (const [m, h] of [[5, 10], [2, 15], [10, 8], [4, 25], [6, 5], [20, 3], [3, 40], [8, 12]]) {
  const p = m * 10 * h;
  add("physics/work-energy-power/work-energy", mcq({
    stem: `${m} kg ভরের বস্তু ভূমি থেকে ${h} m উচ্চতায় আছে। স্থিতিশক্তি কত? ($g=10$ m/s² ধরো)`,
    answer: u(p, "J"), wrong: [u(m * h, "J"), u(0.5 * m * h, "J"), u(m * 9.8 * h * 2, "J")],
    explain: `$U=mgh=${m}\\times10\\times${h}=${fmt(p)}$ J।`, flag: "e",
  }));
}
for (const [m, v1, v2] of [[2, 2, 6], [4, 3, 5], [5, 4, 8], [10, 1, 5], [3, 2, 10], [6, 5, 7], [2, 0, 10], [8, 3, 9]]) {
  const w = 0.5 * m * (v2 * v2 - v1 * v1);
  add("physics/work-energy-power/work-energy", mcq({
    stem: `${m} kg ভরের বস্তুর বেগ ${v1} m/s থেকে ${v2} m/s করতে কত কাজ করতে হবে?`,
    answer: u(w, "J"), wrong: [u(0.5 * m * (v2 - v1) ** 2, "J"), u(m * (v2 - v1), "J"), u(0.5 * m * v2 * v2, "J") === u(w, "J") ? u(w + 10, "J") : u(0.5 * m * v2 * v2, "J")],
    explain: `কাজ-শক্তি উপপাদ্য: $W=\\tfrac12m(v_2^2-v_1^2)=\\tfrac12\\times${m}\\times(${v2}^2-${v1}^2)=${fmt(w)}$ J।`, flag: "h",
  }));
}
for (const n of [2, 3, 4, 5]) {
  add("physics/work-energy-power/work-energy", mcq({
    stem: `কোনো বস্তুর বেগ ${n} গুণ করা হলে এর গতিশক্তি কত গুণ হবে?`,
    answer: `${n * n} গুণ`, wrong: [`${n} গুণ`, `${2 * n} গুণ`, `${n * n * n} গুণ`],
    explain: `$K\\propto v^2$ হওয়ায় বেগ ${n} গুণ হলে গতিশক্তি $${n}^2=${n * n}$ গুণ হয়।`, flag: "e",
  }));
}
for (const [W, t] of [[600, 10], [1200, 20], [900, 15], [2000, 40], [500, 25], [1500, 30], [800, 16], [3000, 60]]) {
  const p = W / t;
  add("physics/work-energy-power/power", mcq({
    stem: `একটি যন্ত্র ${t} s-এ ${W} J কাজ করে। এর ক্ষমতা কত?`,
    answer: u(p, "W"), wrong: [u(W * t, "W"), u(t / W, "W"), u(W - t, "W")],
    explain: `ক্ষমতা $P=\\dfrac{W}{t}=\\dfrac{${W}}{${t}}=${fmt(p)}$ W।`, flag: "e",
  }));
}
for (const [inp, outp] of [[500, 400], [800, 600], [1000, 750], [200, 150], [600, 480], [1500, 900], [400, 300], [250, 200]]) {
  const e = (outp / inp) * 100;
  add("physics/work-energy-power/power", mcq({
    stem: `একটি মেশিনে ${inp} J শক্তি প্রদান করলে ${outp} J কার্যকর কাজ পাওয়া যায়। মেশিনের দক্ষতা কত?`,
    answer: `${fmt(e)}%`, wrong: [`${fmt(100 - e)}%`, `${fmt((inp / outp) * 100)}%`, `${fmt(e / 2)}%`],
    explain: `দক্ষতা $=\\dfrac{\\text{কার্যকর কাজ}}{\\text{মোট শক্তি}}\\times100=\\dfrac{${outp}}{${inp}}\\times100=${fmt(e)}\\%$।`, flag: "m",
  }));
}

// ---------------- Gravitation ----------------
for (const k of [1, 2, 3, 4]) {
  add("physics/gravitation/gravitation-law", mcq({
    stem: `পৃথিবীর পৃষ্ঠ থেকে ${k === 1 ? "" : `${k} `}R উচ্চতায় ($R$ = পৃথিবীর ব্যাসার্ধ) অভিকর্ষজ ত্বরণ ভূপৃষ্ঠের মানের কত গুণ?`,
    answer: `1/${(k + 1) ** 2} গুণ`, wrong: [`1/${k + 1} গুণ`, `1/${2 * k} গুণ`, `1/${k * k} গুণ`],
    explain: `$g'=g\\left(\\dfrac{R}{R+h}\\right)^2=g\\left(\\dfrac{R}{R+${k}R}\\right)^2=\\dfrac{g}{${(k + 1) ** 2}}$।`, flag: "h",
  }));
}
for (const n of [2, 3, 4, 5, 10]) {
  add("physics/gravitation/gravitation-law", mcq({
    stem: `দুটি বস্তুর মধ্যবর্তী দূরত্ব ${n} গুণ করা হলে মহাকর্ষ বল কত গুণ হবে?`,
    answer: `1/${n * n} গুণ`, wrong: [`1/${n} গুণ`, `${n * n} গুণ`, `${n} গুণ`],
    explain: `$F\\propto\\dfrac{1}{r^2}$; দূরত্ব ${n} গুণ হলে বল $\\dfrac{1}{${n}^2}=\\dfrac{1}{${n * n}}$ গুণ হয়।`, flag: "m",
  }));
}
for (const [a, b] of [[2, 2], [2, 3], [3, 3], [2, 4], [3, 4]]) {
  add("physics/gravitation/gravitation-law", mcq({
    stem: `দূরত্ব অপরিবর্তিত রেখে একটি বস্তুর ভর ${a} গুণ এবং অপরটির ভর ${b} গুণ করা হলে মহাকর্ষ বল কত গুণ হবে?`,
    answer: `${a * b} গুণ`, wrong: [`${a + b} গুণ`, `${a * b * 2} গুণ`, `${(a * b) ** 2} গুণ`],
    explain: `$F=G\\dfrac{m_1m_2}{r^2}\\propto m_1m_2$; তাই বল $${a}\\times${b}=${a * b}$ গুণ হবে।`, flag: "m",
  }));
}
for (const w of [60, 120, 180, 240, 300, 600]) {
  add("physics/gravitation/gravitation-law", mcq({
    stem: `পৃথিবীতে একটি বস্তুর ওজন ${w} N। চাঁদে ($g_{\\text{চাঁদ}}=g/6$ ধরে) এর ওজন কত?`,
    answer: u(w / 6, "N"), wrong: [u(w * 6, "N"), u(w, "N"), u(w / 36, "N")],
    explain: `চাঁদে ওজন $W'=\\dfrac{W}{6}=\\dfrac{${w}}{6}=${fmt(w / 6)}$ N (ভর অপরিবর্তিত)।`, flag: "e",
  }));
}

// ---------------- Waves ----------------
for (const [f, l] of [[50, 2], [100, 3.4], [200, 1.7], [500, 0.68], [25, 4], [340, 1], [1000, 0.34], [60, 5]]) {
  const v = f * l;
  add("physics/waves/wave-basics", mcq({
    stem: `কোনো তরঙ্গের কম্পাঙ্ক ${f} Hz এবং তরঙ্গদৈর্ঘ্য ${l} m। তরঙ্গের বেগ কত?`,
    answer: u(v, "m/s"), wrong: [u(f / l, "m/s"), u(l / f, "m/s"), u(f + l, "m/s")],
    explain: `$v=f\\lambda=${f}\\times${l}=${fmt(v)}$ m/s।`, flag: "e",
  }));
}
for (const [v, f] of [[340, 170], [340, 68], [330, 110], [300, 60], [1500, 500], [340, 340], [360, 120], [3e8, 1e6]]) {
  const l = v / f;
  add("physics/waves/wave-basics", mcq({
    stem: `বেগ ${v >= 1e6 ? "$3\\times10^8$" : v} m/s এবং কম্পাঙ্ক ${f >= 1e6 ? "$10^6$" : f} Hz হলে তরঙ্গদৈর্ঘ্য কত?`,
    answer: u(l, "m"), wrong: [u(v * f, "m"), u(f / v, "m"), u(l * 2, "m")],
    explain: `$\\lambda=\\dfrac{v}{f}=${fmt(l)}$ m।`, flag: "m",
  }));
}
for (const f of [2, 4, 5, 10, 20, 25, 50, 100, 200]) {
  add("physics/waves/wave-basics", mcq({
    stem: `কোনো কম্পনের কম্পাঙ্ক ${f} Hz হলে এর পর্যায়কাল কত?`,
    answer: u(1 / f, "s"), wrong: [u(f, "s"), u(2 / f, "s"), u(f / 2, "s")],
    explain: `$T=\\dfrac1f=\\dfrac{1}{${f}}=${fmt(1 / f)}$ s।`, flag: "e",
  }));
}
for (const [a, b] of [[256, 260], [440, 446], [512, 508], [300, 304], [100, 103], [660, 655], [250, 258], [400, 410]]) {
  add("physics/waves/wave-basics", mcq({
    stem: `${a} Hz ও ${b} Hz কম্পাঙ্কের দুটি সুরেলী কাঁটা একসাথে বাজালে প্রতি সেকেন্ডে কয়টি বিট শোনা যাবে?`,
    answer: `${Math.abs(a - b)}টি`, wrong: [`${a + b}টি`, `${Math.abs(a - b) * 2}টি`, `${Math.round((a + b) / 2)}টি`],
    explain: `বিট কম্পাঙ্ক $=|f_1-f_2|=|${a}-${b}|=${Math.abs(a - b)}$ Hz, অর্থাৎ প্রতি সেকেন্ডে ${Math.abs(a - b)}টি।`, flag: "m",
  }));
}
for (const t of [0.5, 1, 1.5, 2, 3, 4, 0.2, 0.6]) {
  const d = (340 * t) / 2;
  add("physics/waves/wave-basics", mcq({
    stem: `একটি শব্দ প্রতিফলকে ধাক্কা খেয়ে ${t} s পর প্রতিধ্বনি রূপে ফিরে এল। বায়ুতে শব্দের বেগ 340 m/s হলে প্রতিফলক কত দূরে?`,
    answer: u(d, "m"), wrong: [u(340 * t, "m"), u(d / 2, "m"), u(340 / t, "m")],
    explain: `শব্দ যাওয়া-আসায় দূরত্ব $2d=vt$ ⇒ $d=\\dfrac{340\\times${t}}{2}=${fmt(d)}$ m।`, flag: "m",
  }));
}

// ---------------- Thermodynamics ----------------
for (const [m, dT] of [[2, 10], [1, 50], [0.5, 40], [3, 20], [5, 15], [4, 25], [0.2, 100], [10, 5]]) {
  const q = m * 4200 * dT;
  add("physics/thermodynamics/laws-thermo", mcq({
    stem: `${m} kg পানির তাপমাত্রা ${dT} °C বাড়াতে কত তাপ লাগবে? (পানির আপেক্ষিক তাপ 4200 J/kg·K)`,
    answer: u(q, "J"), wrong: [u(m * dT, "J"), u(4200 * dT, "J"), u(q / 1000, "J")],
    explain: `$Q=mc\\Delta T=${m}\\times4200\\times${dT}=${fmt(q)}$ J।`, flag: "m",
  }));
}
for (const [T1, T2] of [[400, 300], [500, 300], [600, 300], [800, 200], [1000, 250], [500, 400], [800, 600], [600, 450]]) {
  const e = (1 - T2 / T1) * 100;
  add("physics/thermodynamics/laws-thermo", mcq({
    stem: `একটি কার্নো ইঞ্জিনের উৎসের তাপমাত্রা ${T1} K এবং সংগ্রাহকের তাপমাত্রা ${T2} K। ইঞ্জিনের দক্ষতা কত?`,
    answer: `${fmt(e)}%`, wrong: [`${fmt((T2 / T1) * 100)}%`, `${fmt(((T1 - T2) / T2) * 100)}%`, `${fmt(e / 2)}%`],
    explain: `$\\eta=1-\\dfrac{T_2}{T_1}=1-\\dfrac{${T2}}{${T1}}=${fmt(e / 100)}=${fmt(e)}\\%$।`, flag: "m",
  }));
}
for (const [Q, W] of [[500, 200], [800, 300], [1000, 450], [600, 600], [300, 100], [900, 250], [1200, 700], [400, 50]]) {
  const dU = Q - W;
  add("physics/thermodynamics/laws-thermo", mcq({
    stem: `কোনো গ্যাসকে ${Q} J তাপ দেওয়া হলো এবং গ্যাস ${W} J কাজ করল। অভ্যন্তরীণ শক্তির পরিবর্তন কত?`,
    answer: u(dU, "J"), wrong: [u(Q + W, "J"), u(W - Q, "J"), u(Q * W, "J")],
    explain: `তাপগতিবিদ্যার প্রথম সূত্র: $\\Delta U=Q-W=${Q}-${W}=${dU}$ J।`, flag: "m",
  }));
}
for (const [P1, V1, V2] of [[2, 6, 3], [4, 10, 5], [1, 8, 2], [3, 4, 6], [5, 12, 4], [2, 9, 3], [6, 5, 10], [1, 20, 5]]) {
  const P2 = (P1 * V1) / V2;
  add("physics/thermodynamics/laws-thermo", mcq({
    stem: `স্থির তাপমাত্রায় কোনো গ্যাসের চাপ ${P1} atm ও আয়তন ${V1} L। আয়তন ${V2} L করা হলে চাপ কত হবে?`,
    answer: u(P2, "atm"), wrong: [u((P1 * V2) / V1, "atm"), u(P1 + V1 - V2, "atm"), u(P1 * V1 * V2, "atm")],
    explain: `বয়েলের সূত্র: $P_1V_1=P_2V_2$ ⇒ $P_2=\\dfrac{${P1}\\times${V1}}{${V2}}=${fmt(P2)}$ atm।`, flag: "m",
  }));
}
for (const c of [0, 27, 100, 127, -73, 227, 47, 77]) {
  add("physics/thermodynamics/laws-thermo", mcq({
    stem: `${c} °C তাপমাত্রা কেলভিনে কত? (পরম শূন্য $=-273$ °C ধরো)`,
    answer: u(c + 273, "K"), wrong: [u(c - 273, "K"), u(273 - c, "K"), u(c + 373, "K")],
    explain: `$T(\\text{K})=t(^\\circ\\text{C})+273=${c}+273=${c + 273}$ K।`, flag: "e",
  }));
}

// ---------------- Electrostatics ----------------
for (const n of [2, 3, 4, 5, 10]) {
  add("physics/electrostatics/coulomb-capacitor", mcq({
    stem: `দুটি আধানের মধ্যবর্তী দূরত্ব ${n} গুণ করা হলে তাদের মধ্যকার কুলম্ব বল কত গুণ হবে?`,
    answer: `1/${n * n} গুণ`, wrong: [`1/${n} গুণ`, `${n * n} গুণ`, `${n} গুণ`],
    explain: `কুলম্বের সূত্র: $F\\propto\\dfrac{1}{r^2}$; তাই বল $\\dfrac{1}{${n * n}}$ গুণ।`, flag: "m",
  }));
}
for (const [a, b] of [[3, 6], [4, 12], [6, 12], [10, 15], [2, 2], [20, 30], [5, 20], [12, 4]]) {
  const c = (a * b) / (a + b);
  add("physics/electrostatics/coulomb-capacitor", mcq({
    stem: `${a} μF ও ${b} μF-এর দুটি ধারক শ্রেণিতে যুক্ত করলে তুল্য ধারকত্ব কত?`,
    answer: u(c, "μF"), wrong: [u(a + b, "μF"), u(a * b, "μF"), u(Math.abs(a - b), "μF")],
    explain: `শ্রেণিতে $C=\\dfrac{C_1C_2}{C_1+C_2}=\\dfrac{${a}\\times${b}}{${a}+${b}}=${fmt(c)}$ μF।`, flag: "m",
  }));
  add("physics/electrostatics/coulomb-capacitor", mcq({
    stem: `${a} μF ও ${b} μF-এর দুটি ধারক সমান্তরালে যুক্ত করলে তুল্য ধারকত্ব কত?`,
    answer: u(a + b, "μF"), wrong: [u(c, "μF"), u(a * b, "μF"), u(Math.abs(a - b), "μF")],
    explain: `সমান্তরালে $C=C_1+C_2=${a}+${b}=${a + b}$ μF।`, flag: "e",
  }));
}
for (const [C, V] of [[2, 100], [5, 50], [10, 20], [4, 250], [1, 500], [20, 10], [3, 100], [8, 125]]) {
  const q = C * V;
  add("physics/electrostatics/coulomb-capacitor", mcq({
    stem: `${C} μF ধারকের দুই প্রান্তে ${V} V বিভব পার্থক্য প্রয়োগ করলে সঞ্চিত আধান কত?`,
    answer: u(q, "μC"), wrong: [u(C / V, "μC"), u(0.5 * C * V, "μC"), u(C + V, "μC")],
    explain: `$Q=CV=${C}\\ \\mu\\text{F}\\times${V}\\ \\text{V}=${q}\\ \\mu\\text{C}$।`, flag: "m",
  }));
}
for (const [C, V] of [[10, 100], [2, 200], [4, 50], [20, 10], [5, 400], [1, 1000], [8, 25], [6, 100]]) {
  const U = 0.5 * C * 1e-6 * V * V;
  add("physics/electrostatics/coulomb-capacitor", mcq({
    stem: `${C} μF ধারকের দুই প্রান্তে ${V} V বিভব পার্থক্য থাকলে ধারকে সঞ্চিত শক্তি কত?`,
    answer: u(U, "J"), wrong: [u(C * 1e-6 * V, "J"), u(C * 1e-6 * V * V, "J"), u(U * 2 * V, "J")],
    explain: `$U=\\tfrac12CV^2=\\tfrac12\\times${C}\\times10^{-6}\\times${V}^2=${fmt(U)}$ J।`, flag: "h",
  }));
}
for (const [F, q] of [[10, 2], [20, 4], [6, 3], [100, 5], [12, 4], [50, 10], [9, 3], [8, 2]]) {
  add("physics/electrostatics/coulomb-capacitor", mcq({
    stem: `${q} C আধানের ওপর ${F} N বল ক্রিয়া করলে তড়িৎক্ষেত্রের প্রাবল্য কত?`,
    answer: u(F / q, "N/C"), wrong: [u(F * q, "N/C"), u(q / F, "N/C"), u(F - q, "N/C")],
    explain: `$E=\\dfrac{F}{q}=\\dfrac{${F}}{${q}}=${fmt(F / q)}$ N/C।`, flag: "e",
  }));
}

// ---------------- Current electricity ----------------
for (const [V, R] of [[15, 3], [24, 6], [10, 5], [220, 44], [9, 3], [6, 12], [100, 25], [48, 8]]) {
  add("physics/current-electricity/ohm-circuits", mcq({
    stem: `${V} V বিভব পার্থক্যে ${R} Ω রোধের মধ্য দিয়ে কত প্রবাহ চলবে?`,
    answer: u(V / R, "A"), wrong: [u(V * R, "A"), u(R / V, "A"), u(V - R, "A")],
    explain: `ওহমের সূত্র: $I=\\dfrac{V}{R}=\\dfrac{${V}}{${R}}=${fmt(V / R)}$ A।`, flag: "e",
  }));
}
for (const [a, b, c] of [[2, 3, 5], [4, 6, 10], [10, 20, 30], [1, 2, 3], [5, 5, 10], [8, 12, 20], [3, 7, 10], [6, 9, 15]]) {
  add("physics/current-electricity/ohm-circuits", mcq({
    stem: `${a} Ω, ${b} Ω ও ${c} Ω-এর তিনটি রোধ শ্রেণিতে যুক্ত করলে তুল্য রোধ কত?`,
    answer: u(a + b + c, "Ω"), wrong: [u((a * b * c) / (a * b + b * c + a * c), "Ω"), u(a * b * c, "Ω"), u((a + b + c) / 3, "Ω")],
    explain: `শ্রেণিতে $R=R_1+R_2+R_3=${a}+${b}+${c}=${a + b + c}$ Ω।`, flag: "e",
  }));
}
for (const [a, b] of [[6, 3], [4, 12], [10, 15], [2, 2], [20, 30], [8, 8], [12, 6], [9, 18]]) {
  const r = (a * b) / (a + b);
  add("physics/current-electricity/ohm-circuits", mcq({
    stem: `${a} Ω ও ${b} Ω-এর দুটি রোধ সমান্তরালে যুক্ত করলে তুল্য রোধ কত?`,
    answer: u(r, "Ω"), wrong: [u(a + b, "Ω"), u(a * b, "Ω"), u((a + b) / 2, "Ω")],
    explain: `সমান্তরালে $\\dfrac1R=\\dfrac1{${a}}+\\dfrac1{${b}}$ ⇒ $R=\\dfrac{${a}\\times${b}}{${a}+${b}}=${fmt(r)}$ Ω।`, flag: "m",
  }));
}
for (const [I, R] of [[2, 7], [3, 4], [5, 2], [4, 10], [1, 50], [6, 3], [0.5, 40], [10, 1]]) {
  const p = I * I * R;
  add("physics/current-electricity/ohm-circuits", mcq({
    stem: `${R} Ω রোধের মধ্য দিয়ে ${I} A প্রবাহ চললে ক্ষমতা কত?`,
    answer: u(p, "W"), wrong: [u(I * R, "W"), u(I * I * R * 2, "W"), u(I * R * R, "W")],
    explain: `$P=I^2R=${I}^2\\times${R}=${fmt(p)}$ W।`, flag: "m",
  }));
}
for (const [P, h, d, rate] of [[100, 5, 30, 8], [60, 10, 30, 8], [40, 6, 30, 10], [1000, 2, 30, 8], [200, 5, 30, 10], [100, 8, 30, 9], [500, 4, 10, 8], [150, 4, 20, 10]]) {
  const units = (P / 1000) * h * d;
  const cost = units * rate;
  add("physics/current-electricity/ohm-circuits", mcq({
    stem: `${P} W-এর একটি যন্ত্র প্রতিদিন ${h} ঘণ্টা চলে। প্রতি ইউনিট (1 kWh) ৳${rate} হলে ${d} দিনে বিদ্যুৎ বিল কত?`,
    answer: `৳${fmt(cost)}`, wrong: [`৳${fmt(P * h * d * rate)}`, `৳${fmt(units)}`, `৳${fmt(cost * 2)}`],
    explain: `শক্তি $=${P / 1000}\\ \\text{kW}\\times${h}\\ \\text{h}\\times${d}=${fmt(units)}$ kWh; বিল $=${fmt(units)}\\times${rate}=${fmt(cost)}$ টাকা।`, flag: "m",
  }));
}
for (const [I, t] of [[2, 5], [3, 10], [0.5, 20], [5, 6], [10, 3], [1.5, 4], [4, 25], [0.2, 50]]) {
  add("physics/current-electricity/ohm-circuits", mcq({
    stem: `${I} A প্রবাহ ${t} s ধরে চললে পরিবাহীর কোনো প্রস্থচ্ছেদ দিয়ে কত আধান প্রবাহিত হয়?`,
    answer: u(I * t, "C"), wrong: [u(I / t, "C"), u(t / I, "C"), u(I + t, "C")],
    explain: `$Q=It=${I}\\times${t}=${fmt(I * t)}$ C।`, flag: "e",
  }));
}

export const physicsGenerated = out;
