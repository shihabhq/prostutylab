// Computed chemistry questions. Molar masses are summed from the atomic masses below; nothing is typed in by hand.
import { fmt, mcq, u } from "./lib.mjs";

const out = {};
const add = (key, item) => (out[key] ??= []).push(item);

// Atomic masses as used in NCTB-level problems
const AM = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 63.5, Zn: 65 };
const compounds = [
  { f: "H₂O", c: { H: 2, O: 1 } }, { f: "CO₂", c: { C: 1, O: 2 } }, { f: "NaCl", c: { Na: 1, Cl: 1 } }, { f: "CaCO₃", c: { Ca: 1, C: 1, O: 3 } },
  { f: "H₂SO₄", c: { H: 2, S: 1, O: 4 } }, { f: "NaOH", c: { Na: 1, O: 1, H: 1 } }, { f: "HCl", c: { H: 1, Cl: 1 } }, { f: "NH₃", c: { N: 1, H: 3 } },
  { f: "CH₄", c: { C: 1, H: 4 } }, { f: "C₆H₁₂O₆", c: { C: 6, H: 12, O: 6 } }, { f: "KOH", c: { K: 1, O: 1, H: 1 } }, { f: "Ca(OH)₂", c: { Ca: 1, O: 2, H: 2 } },
  { f: "Na₂CO₃", c: { Na: 2, C: 1, O: 3 } }, { f: "HNO₃", c: { H: 1, N: 1, O: 3 } }, { f: "MgO", c: { Mg: 1, O: 1 } }, { f: "Al₂O₃", c: { Al: 2, O: 3 } },
  { f: "Fe₂O₃", c: { Fe: 2, O: 3 } }, { f: "CuSO₄", c: { Cu: 1, S: 1, O: 4 } }, { f: "KMnO₄", c: { K: 1, Mn: 1, O: 4 } }, { f: "C₂H₅OH", c: { C: 2, H: 6, O: 1 } },
].map((x) => ({ ...x, M: Object.entries(x.c).reduce((s, [e, n]) => s + AM[e] * n, 0), simple: Object.keys(x.c).reduce((s, e) => s + AM[e], 0) }));

const molarList = "(H = 1, C = 12, N = 14, O = 16, Na = 23, Mg = 24, Al = 27, S = 32, Cl = 35.5, K = 39, Ca = 40, Mn = 55, Fe = 56, Cu = 63.5, Zn = 65)";
const atomsOf = (c) => Object.keys(c.c).map((e) => `${e} = ${AM[e]}`).join(", ");

// ---------- Mole concept ----------
for (const c of compounds) {
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${c.f}-এর আণবিক ভর (মোলার ভর) কত? (${atomsOf(c)})`,
    answer: u(c.M, "g/mol"), wrong: [u(c.simple, "g/mol"), u(c.M * 2, "g/mol"), u(c.M + 1, "g/mol")],
    explain: `${c.f}-এর মোলার ভর = ${Object.entries(c.c).map(([e, n]) => `${n > 1 ? n + " × " : ""}${AM[e]}`).join(" + ")} = ${fmt(c.M)} g/mol।`, flag: "e",
  }));
}
for (const [c, k] of [[compounds[0], 2], [compounds[1], 0.5], [compounds[2], 2], [compounds[3], 0.25], [compounds[4], 3], [compounds[5], 0.5], [compounds[9], 0.1], [compounds[12], 2], [compounds[13], 0.5], [compounds[14], 5], [compounds[15], 0.5], [compounds[17], 2]]) {
  const m = c.M * k;
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${fmt(m)} g ${c.f}-এ কত মোল ${c.f} আছে? (${atomsOf(c)})`,
    answer: `${fmt(k)} মোল`, wrong: [`${fmt(m * c.M)} মোল`, `${fmt(k * 2)} মোল`, `${fmt(k / 2)} মোল`],
    explain: `মোল $=\\dfrac{\\text{ভর}}{\\text{মোলার ভর}}=\\dfrac{${fmt(m)}}{${fmt(c.M)}}=${fmt(k)}$।`, flag: "m",
  }));
}
for (const [c, n] of [[compounds[0], 3], [compounds[1], 2], [compounds[2], 0.25], [compounds[3], 0.2], [compounds[4], 0.1], [compounds[5], 2.5], [compounds[7], 4], [compounds[8], 5], [compounds[10], 0.5], [compounds[11], 0.1]]) {
  const m = c.M * n;
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${fmt(n)} মোল ${c.f}-এর ভর কত? (${atomsOf(c)})`,
    answer: u(m, "g"), wrong: [u(n / c.M, "g"), u(c.M + n, "g"), u(m * 2, "g")],
    explain: `ভর = মোল × মোলার ভর = ${fmt(n)} × ${fmt(c.M)} = ${fmt(m)} g।`, flag: "m",
  }));
}
for (const n of [0.5, 2, 3, 0.1, 5, 1.5, 4]) {
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${fmt(n)} মোল পদার্থে অণুর সংখ্যা কত? ($N_A=6.022\\times10^{23}$)`,
    answer: `$${fmt(n * 6.022)}\\times10^{23}$`, wrong: [`$${fmt(n * 6.022)}\\times10^{22}$`, `$${fmt(n * 6.022)}\\times10^{24}$`, `$${fmt(n / 6.022)}\\times10^{23}$`],
    explain: `অণুর সংখ্যা = মোল × $N_A$ = $${fmt(n)}\\times6.022\\times10^{23}=${fmt(n * 6.022)}\\times10^{23}$।`, flag: "m",
  }));
}
for (const n of [0.5, 2, 3, 0.25, 5, 1.5, 4, 0.1]) {
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `STP-তে ${fmt(n)} মোল আদর্শ গ্যাসের আয়তন কত? (STP-তে 1 মোল = 22.4 L)`,
    answer: u(n * 22.4, "L"), wrong: [u(n / 22.4, "L"), u(n * 11.2, "L"), u(n * 24.5, "L")],
    explain: `আয়তন = মোল × 22.4 = ${fmt(n)} × 22.4 = ${fmt(n * 22.4)} L।`, flag: "e",
  }));
}
for (const [c, k] of [[compounds[1], 1], [compounds[1], 2], [compounds[7], 1], [compounds[8], 2], [compounds[7], 4], [compounds[8], 0.5]]) {
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `STP-তে ${fmt(c.M * k)} g ${c.f} গ্যাসের আয়তন কত? (${atomsOf(c)}; STP-তে 1 মোল = 22.4 L)`,
    answer: u(k * 22.4, "L"), wrong: [u((c.M * k) / 22.4, "L"), u(c.M * k * 22.4, "L"), u(k * 11.2, "L")],
    explain: `মোল $=${fmt(c.M * k)}/${fmt(c.M)}=${fmt(k)}$; আয়তন $=${fmt(k)}\\times22.4=${fmt(k * 22.4)}$ L।`, flag: "h",
  }));
}
for (const [n, T, P] of [[1, 273, 1], [2, 300, 2], [1, 300, 1], [0.5, 400, 2], [3, 273, 3], [1, 350, 5], [2, 273, 1], [4, 300, 4]]) {
  const V = (n * 0.0821 * T) / P;
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${n} মোল আদর্শ গ্যাস ${T} K তাপমাত্রা ও ${P} atm চাপে কত আয়তন দখল করবে? ($R=0.0821$ L atm mol⁻¹ K⁻¹)`,
    answer: u(V, "L"), wrong: [u((n * 0.0821 * (T - 273)) / P, "L"), u(V * 2, "L"), u((n * T) / (0.0821 * P), "L")],
    explain: `$PV=nRT$ ⇒ $V=\\dfrac{nRT}{P}=\\dfrac{${n}\\times0.0821\\times${T}}{${P}}=${fmt(V)}$ L।`, flag: "h",
  }));
}
for (const [c, m, V] of [[compounds[5], 4, 500], [compounds[5], 8, 1000], [compounds[10], 5.6, 200], [compounds[2], 5.85, 250], [compounds[4], 4.9, 500], [compounds[14], 4, 1000], [compounds[12], 5.3, 500], [compounds[7], 1.7, 100]]) {
  const M = m / c.M / (V / 1000);
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${V} mL দ্রবণে ${m} g ${c.f} দ্রবীভূত থাকলে দ্রবণের মোলারিটি কত? (${atomsOf(c)})`,
    answer: u(M, "M"), wrong: [u(m / (V / 1000), "M"), u(M * 2, "M"), u(m / c.M / V, "M")],
    explain: `মোল $=${m}/${fmt(c.M)}=${fmt(m / c.M)}$; আয়তন $=${V / 1000}$ L; মোলারিটি $=${fmt(m / c.M)}/${V / 1000}=${fmt(M)}$ M।`, flag: "h",
  }));
}
for (const [c, M, V] of [[compounds[5], 0.5, 200], [compounds[5], 0.1, 500], [compounds[2], 0.2, 500], [compounds[10], 1, 100], [compounds[4], 0.5, 200], [compounds[12], 0.25, 400], [compounds[2], 2, 250], [compounds[13], 0.1, 1000]]) {
  const m = M * (V / 1000) * c.M;
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${V} mL ${fmt(M)} M ${c.f} দ্রবণ তৈরি করতে কত গ্রাম ${c.f} লাগবে? (${atomsOf(c)})`,
    answer: u(m, "g"), wrong: [u(M * c.M, "g"), u(M * V, "g"), u(m * 10, "g")],
    explain: `মোল $=M\\times V=${fmt(M)}\\times${V / 1000}=${fmt(M * V / 1000)}$; ভর $=${fmt(M * V / 1000)}\\times${fmt(c.M)}=${fmt(m)}$ g।`, flag: "h",
  }));
}
for (const [M1, V1, V2] of [[2, 50, 200], [1, 100, 500], [0.5, 200, 1000], [4, 25, 100], [3, 100, 300], [2, 250, 500], [6, 50, 300], [1, 40, 200]]) {
  const M2 = (M1 * V1) / V2;
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${M1} M দ্রবণের ${V1} mL-কে পানি মিশিয়ে ${V2} mL করা হলে নতুন দ্রবণের মোলারিটি কত?`,
    answer: u(M2, "M"), wrong: [u((M1 * V2) / V1, "M"), u(M1 + V1 / V2, "M"), u(M2 * 2, "M")],
    explain: `লঘুকরণ: $M_1V_1=M_2V_2$ ⇒ $M_2=\\dfrac{${M1}\\times${V1}}{${V2}}=${fmt(M2)}$ M।`, flag: "m",
  }));
}
for (const [c, el] of [[compounds[0], "H"], [compounds[1], "O"], [compounds[3], "Ca"], [compounds[4], "S"], [compounds[7], "N"], [compounds[8], "C"], [compounds[9], "C"], [compounds[15], "Al"], [compounds[16], "Fe"], [compounds[17], "Cu"]]) {
  const p = ((AM[el] * c.c[el]) / c.M) * 100;
  add("chemistry/mole-concept/mole-basics", mcq({
    stem: `${c.f}-এ ${el}-এর শতকরা ভর কত? (${atomsOf(c)})`,
    answer: `${fmt(p)}%`, wrong: [`${fmt(100 - p)}%`, `${fmt((AM[el] / c.M) * 100)}%`, `${fmt(p / 2)}%`],
    explain: `% ${el} $=\\dfrac{${c.c[el]}\\times${AM[el]}}{${fmt(c.M)}}\\times100=${fmt(p)}\\%$।`, flag: "h",
  }));
}

// ---------- Acids, bases, pH ----------
const sup = (k) => `$10^{${k}}$`;
for (const k of [1, 2, 3, 4, 5, 6]) {
  add("chemistry/acid-base/ph-basics", mcq({
    stem: `$10^{-${k}}$ M HCl দ্রবণের pH কত? (সম্পূর্ণ বিয়োজিত ধরো)`,
    answer: String(k), wrong: [String(14 - k), String(k + 1), String(k === 1 ? 7 : k - 1)],
    explain: `$[H^+]=10^{-${k}}$ M, তাই pH $=-\\log10^{-${k}}=${k}$।`, flag: "e",
  }));
  add("chemistry/acid-base/ph-basics", mcq({
    stem: `$10^{-${k}}$ M NaOH দ্রবণের pH কত? (25 °C, সম্পূর্ণ বিয়োজিত ধরো)`,
    answer: String(14 - k), wrong: [String(k), String(7 - k < 0 ? 7 : 7 - k), String(15 - k)],
    explain: `pOH $=${k}$, তাই pH $=14-${k}=${14 - k}$।`, flag: "m",
  }));
  add("chemistry/acid-base/ph-basics", mcq({
    stem: `কোনো দ্রবণের pH = ${k} হলে এর হাইড্রোজেন আয়নের ঘনমাত্রা কত?`,
    answer: `${sup(-k)} M`, wrong: [`${sup(k)} M`, `${sup(-(14 - k))} M`, `${sup(-(k + 1))} M`],
    explain: `$[H^+]=10^{-\\text{pH}}=10^{-${k}}$ M।`, flag: "m",
  }));
}
for (const [a, b] of [[2, 1], [2, 2], [2, 3], [2, 4], [5, 2], [5, 3], [5, 4], [5, 1]]) {
  const pH = b - Math.log10(a);
  add("chemistry/acid-base/ph-basics", mcq({
    stem: `$[H^+]=${a}\\times10^{-${b}}$ M হলে pH কত? ($\\log${a}=${a === 2 ? "0.301" : "0.699"}$)`,
    answer: pH.toFixed(2), wrong: [String(b), (b + Math.log10(a)).toFixed(2), (14 - pH).toFixed(2)],
    explain: `pH $=-\\log(${a}\\times10^{-${b}})=${b}-\\log${a}=${b}-${a === 2 ? "0.301" : "0.699"}=${pH.toFixed(2)}$।`, flag: "h",
  }));
}
for (const p of [1, 2, 3, 4, 5, 6, 9, 10, 11]) {
  add("chemistry/acid-base/ph-basics", mcq({
    stem: `25 °C-এ কোনো দ্রবণের pOH = ${p} হলে এর pH কত?`,
    answer: String(14 - p), wrong: [String(p), String(7 - p === 0 ? 8 : Math.abs(7 - p)), String(14 + p)],
    explain: `pH + pOH = 14 ⇒ pH $=14-${p}=${14 - p}$।`, flag: "e",
  }));
}
for (const [Ma, Va, Mb] of [[0.1, 20, 0.2], [0.2, 25, 0.1], [0.5, 10, 0.25], [0.1, 50, 0.5], [1, 10, 0.5], [0.4, 25, 0.2], [0.3, 20, 0.6], [0.2, 40, 0.8]]) {
  const Vb = (Ma * Va) / Mb;
  add("chemistry/acid-base/ph-basics", mcq({
    stem: `${Ma} M HCl-এর ${Va} mL সম্পূর্ণ প্রশমিত করতে ${Mb} M NaOH-এর কত mL লাগবে?`,
    answer: u(Vb, "mL"), wrong: [u((Mb * Va) / Ma, "mL"), u(Va, "mL"), u(Vb * 2, "mL")],
    explain: `HCl + NaOH → NaCl + H₂O (1 : 1); $M_aV_a=M_bV_b$ ⇒ $V_b=\\dfrac{${Ma}\\times${Va}}{${Mb}}=${fmt(Vb)}$ mL।`, flag: "m",
  }));
}

// ---------- Electrochemistry ----------
for (const [metal, M, n, k] of [["Cu", 63.5, 2, 1], ["Ag", 108, 1, 1], ["Zn", 65, 2, 1], ["Al", 27, 3, 1], ["Na", 23, 1, 2], ["Cu", 63.5, 2, 0.5], ["Zn", 65, 2, 2], ["Ag", 108, 1, 0.5], ["Al", 27, 3, 2], ["Cu", 63.5, 2, 2]]) {
  const I = 5, t = (96500 * k) / I;
  const m = (M * k) / n;
  add("chemistry/electrochemistry/cells-electrolysis", mcq({
    stem: `${I} A প্রবাহ ${fmt(t)} s ধরে ${metal}${n === 1 ? "⁺" : n === 2 ? "²⁺" : "³⁺"} দ্রবণের মধ্য দিয়ে চালনা করলে ক্যাথোডে কত গ্রাম ${metal} জমা হবে? (${metal} = ${M}, F = 96500 C/mol)`,
    answer: u(m, "g"), wrong: [u(M * k * n, "g"), u(M * k, "g"), u(m / 2, "g")],
    explain: `$Q=It=${I}\\times${fmt(t)}=${fmt(96500 * k)}$ C = ${fmt(k)} F; ভর $=\\dfrac{M}{n}\\times${fmt(k)}=\\dfrac{${M}}{${n}}\\times${fmt(k)}=${fmt(m)}$ g।`, flag: "h",
  }));
}
const E = { Mg: -2.37, Zn: -0.76, Fe: -0.44, Cu: 0.34, Ag: 0.8 };
for (const [an, ca] of [["Zn", "Cu"], ["Zn", "Ag"], ["Fe", "Cu"], ["Fe", "Ag"], ["Cu", "Ag"], ["Zn", "Fe"], ["Mg", "Cu"], ["Mg", "Zn"], ["Mg", "Ag"], ["Mg", "Fe"]]) {
  const emf = E[ca] - E[an];
  add("chemistry/electrochemistry/cells-electrolysis", mcq({
    stem: `$E^\\circ_{${an}^{n+}/${an}}=${E[an]}$ V এবং $E^\\circ_{${ca}^{n+}/${ca}}=${E[ca]}$ V হলে ${an}–${ca} গ্যালভানিক কোষের প্রমাণ emf কত?`,
    answer: `${emf.toFixed(2)} V`, wrong: [`${(E[ca] + E[an]).toFixed(2)} V`, `${(-emf).toFixed(2)} V`, `${(emf / 2).toFixed(2)} V`],
    explain: `$E^\\circ_{cell}=E^\\circ_{ক্যাথোড}-E^\\circ_{অ্যানোড}=${E[ca]}-(${E[an]})=${emf.toFixed(2)}$ V (${an} অ্যানোড, ${ca} ক্যাথোড)।`, flag: "h",
  }));
}

// ---------- Organic basics ----------
for (let n = 2; n <= 10; n++) {
  add("chemistry/organic-basics/hydrocarbons", mcq({
    stem: `${n} কার্বনবিশিষ্ট আলকেনের আণবিক সংকেত কোনটি?`,
    answer: `C${n}H${2 * n + 2}`, wrong: [`C${n}H${2 * n}`, `C${n}H${2 * n - 2}`, `C${n}H${2 * n + 1}`],
    explain: `আলকেনের সাধারণ সংকেত $C_nH_{2n+2}$; $n=${n}$ হলে C${n}H${2 * n + 2}।`, flag: "e",
  }));
}
for (let n = 1; n <= 8; n++) {
  const M = 12 * n + (2 * n + 2);
  add("chemistry/organic-basics/hydrocarbons", mcq({
    stem: `C${n}H${2 * n + 2}-এর আণবিক ভর কত? (C = 12, H = 1)`,
    answer: u(M, "g/mol"), wrong: [u(M + 2, "g/mol"), u(M - 2, "g/mol"), u(12 * n + 2 * n, "g/mol")],
    explain: `${n} × 12 + ${2 * n + 2} × 1 = ${M} g/mol।`, flag: "m",
  }));
}
for (let n = 2; n <= 8; n++) {
  add("chemistry/organic-basics/hydrocarbons", mcq({
    stem: `${n} কার্বনবিশিষ্ট আলকিনে (একটি দ্বিবন্ধনযুক্ত) হাইড্রোজেনের সংখ্যা কত?`,
    answer: String(2 * n), wrong: [String(2 * n + 2), String(2 * n - 2), String(n)],
    explain: `আলকিনের সাধারণ সংকেত $C_nH_{2n}$; $n=${n}$ হলে H $=${2 * n}$টি।`, flag: "m",
  }));
}

// ---------- Periodic table & atomic structure ----------
const order = [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6], ["4s", 2]];
const supd = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶" };
function config(z) {
  let left = z, parts = [];
  for (const [o, cap] of order) { if (left <= 0) break; const e = Math.min(cap, left); parts.push(`${o}${supd[e]}`); left -= e; }
  return parts.join(" ");
}
const names = { 3: "Li", 6: "C", 7: "N", 8: "O", 9: "F", 10: "Ne", 11: "Na", 12: "Mg", 13: "Al", 14: "Si", 15: "P", 16: "S", 17: "Cl", 19: "K", 20: "Ca" };
for (const z of Object.keys(names).map(Number)) {
  add("chemistry/periodic-table/periodic-trends", mcq({
    stem: `${names[z]} (পারমাণবিক সংখ্যা ${z})-এর ইলেকট্রন বিন্যাস কোনটি?`,
    answer: config(z), wrong: [config(z + 1), config(z - 1), config(z + 2)],
    explain: `${z}টি ইলেকট্রনকে 1s, 2s, 2p, 3s, 3p, 4s ক্রমে পূরণ করলে ${config(z)}।`, flag: "m",
  }));
}
const valence = { 3: 1, 6: 4, 7: 5, 8: 6, 9: 7, 10: 8, 11: 1, 12: 2, 13: 3, 14: 4, 15: 5, 16: 6, 17: 7, 19: 1, 20: 2 };
for (const z of Object.keys(valence).map(Number)) {
  const v = valence[z];
  add("chemistry/periodic-table/periodic-trends", mcq({
    stem: `${names[z]} (পারমাণবিক সংখ্যা ${z}) পরমাণুর যোজ্যতা স্তরে (সর্বশেষ কক্ষে) ইলেকট্রন সংখ্যা কত?`,
    answer: String(v), wrong: [String(v + 1), String(v === 1 ? 8 : v - 1), String(z)],
    explain: `ইলেকট্রন বিন্যাস ${config(z)}; সর্বশেষ কক্ষের ইলেকট্রন $=${v}$।`, flag: "m",
  }));
}
for (const [A, Z] of [[23, 11], [35, 17], [39, 19], [27, 13], [40, 20], [31, 15], [32, 16], [24, 12], [19, 9], [14, 7]]) {
  add("chemistry/periodic-table/periodic-trends", mcq({
    stem: `কোনো পরমাণুর ভরসংখ্যা ${A} এবং পারমাণবিক সংখ্যা ${Z}। এতে নিউট্রনের সংখ্যা কত?`,
    answer: String(A - Z), wrong: [String(A + Z), String(Z), String(A)],
    explain: `নিউট্রন সংখ্যা = ভরসংখ্যা − পারমাণবিক সংখ্যা = ${A} − ${Z} = ${A - Z}।`, flag: "e",
  }));
}
const grp = { 3: [2, 1], 4: [2, 2], 5: [2, 13], 6: [2, 14], 7: [2, 15], 8: [2, 16], 9: [2, 17], 10: [2, 18], 11: [3, 1], 12: [3, 2], 13: [3, 13], 14: [3, 14], 15: [3, 15], 16: [3, 16], 17: [3, 17], 18: [3, 18], 19: [4, 1], 20: [4, 2] };
for (const z of Object.keys(grp).map(Number)) {
  const [per, g] = grp[z];
  add("chemistry/periodic-table/periodic-trends", mcq({
    stem: `পারমাণবিক সংখ্যা ${z} হলে মৌলটি আধুনিক পর্যায় সারণির (১৮ গ্রুপ পদ্ধতি) কোন গ্রুপে অবস্থিত?`,
    answer: `গ্রুপ ${g}`, wrong: [1, 2, 13, 14, 15, 16, 17, 18].filter((x) => x !== g).sort((x, y) => Math.abs(x - g) - Math.abs(y - g)).slice(0, 3).map((x) => `গ্রুপ ${x}`),
    explain: `ইলেকট্রন বিন্যাস ${config(z)}; ${per}য় পর্যায়ে সর্বশেষ কক্ষের ইলেকট্রন বিন্যাস অনুযায়ী মৌলটি গ্রুপ ${g}-এ পড়ে।`, flag: "m",
  }));
}

// ---------- Bonding by electronegativity difference ----------
const EN = { Na: 0.93, K: 0.82, Mg: 1.31, H: 2.2, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Cl: 3.16 };
const kinds = ["আয়নিক বন্ধন", "সমযোজী বন্ধন (পোলার)", "সমযোজী বন্ধন (অপোলার)", "ধাতব বন্ধন"];
for (const [f, a, b] of [["NaCl", "Na", "Cl"], ["KF", "K", "F"], ["MgO", "Mg", "O"], ["HCl", "H", "Cl"], ["H₂O (O–H)", "H", "O"], ["NH₃ (N–H)", "H", "N"], ["KCl", "K", "Cl"], ["Na₂O (Na–O)", "Na", "O"]]) {
  const d = Math.abs(EN[a] - EN[b]);
  const k = d >= 1.7 ? kinds[0] : kinds[1];
  add("chemistry/chemical-bonding/ionic-covalent", mcq({
    stem: `${f}-এ ${a} ও ${b}-এর তড়িৎ ঋণাত্মকতা যথাক্রমে ${EN[a]} ও ${EN[b]}। (পার্থক্য ≥ 1.7 হলে আয়নিক ধরো) বন্ধনের ধরন কী?`,
    answer: k, wrong: kinds.filter((x) => x !== k).slice(0, 3),
    explain: `তড়িৎ ঋণাত্মকতার পার্থক্য $=|${EN[a]}-${EN[b]}|=${fmt(d)}$; ${d >= 1.7 ? "এটি 1.7-এর বেশি, তাই আয়নিক" : "এটি 1.7-এর কম এবং শূন্য নয়, তাই পোলার সমযোজী"}।`, flag: "m",
  }));
}
for (const f of ["Cl₂", "N₂", "O₂", "H₂", "F₂"]) {
  add("chemistry/chemical-bonding/ionic-covalent", mcq({
    stem: `${f} অণুতে বন্ধনের ধরন কী?`,
    answer: kinds[2], wrong: [kinds[0], kinds[1], kinds[3]],
    explain: `একই মৌলের দুটি পরমাণুর তড়িৎ ঋণাত্মকতা সমান (পার্থক্য শূন্য), তাই বন্ধন অপোলার সমযোজী।`, flag: "e",
  }));
}

export const chemistryGenerated = out;
