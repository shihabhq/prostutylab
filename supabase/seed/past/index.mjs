// Past admission questions. Each .txt file is one paper: a header (@slug, @title, @label, @year, @batch) and one question per line:
//   no ¦ alias ¦ stem ¦ option ;; option ;; ... ¦ correct letter ¦ explanation [¦ flags: P public sample, e/m/h difficulty]
// Solutions are written by ProstutyLab. The same question set in two papers is stored once and shared.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SUBJECT = { ph: "physics", ch: "chemistry", ma: "higher-math", bi: "biology", en: "english", bn: "bangla", ict: "ict", mn: "mental-ability", gkb: "general-knowledge-bangladesh", gki: "general-knowledge-international" };
const TOPIC = {
  ph: { vec: "vectors/dot-cross-product", mech: "newtonian-mechanics/laws-of-motion", mom: "newtonian-mechanics/momentum-impulse", wep: "work-energy-power/work-energy", grav: "gravitation/gravitation-law", wave: "waves/wave-basics", thermo: "thermodynamics/laws-thermo", es: "electrostatics/coulomb-capacitor", cur: "current-electricity/ohm-circuits", unit: "measurement/units-dimensions", matter: "properties-of-matter/elasticity-fluids", shm: "periodic-motion/shm-pendulum", gas: "ideal-gas/gas-kinetic-theory", mag: "magnetism/magnetic-effects", geo: "geometrical-optics/reflection-refraction", opt: "physical-optics/interference-diffraction", mod: "modern-physics/relativity-quantum", atom: "atomic-nuclear/nucleus-radioactivity", semi: "semiconductor-electronics/diode-transistor-logic" },
  ch: { mole: "mole-concept/mole-basics", per: "periodic-table/periodic-trends", bond: "chemical-bonding/ionic-covalent", ph: "acid-base/ph-basics", elec: "electrochemistry/cells-electrolysis", org: "organic-basics/hydrocarbons", func: "organic-functional/functional-groups", qual: "qualitative-chemistry/atomic-structure-tests", eq: "chemical-change/equilibrium", voc: "vocational-chemistry/food-vocational", quant: "quantitative-chemistry/titration-redox", gas: "environmental-chemistry/gases-environment" },
  ma: { mat: "matrix-determinant/matrix-basics", vec: "vectors/vector-operations", line: "straight-line/slope-distance", circ: "circle/circle-equation", pc: "permutation-combination/pc-basics", trig: "trigonometry/trig-identities", diff: "differentiation/basic-derivatives", int: "integration/basic-integrals", cx: "complex-numbers/complex-basics", bin: "binomial-expansion/binomial-basics", conic: "conics/conic-sections", poly: "polynomials/roots-equations", func: "functions/functions-limits", itrig: "inverse-trigonometry/inverse-trig-equations", stat: "statics/forces", dyn: "dynamics/projectile-motion", ineq: "real-numbers/inequalities", prob: "probability/probability-basics" },
  bi: { cell: "cell-structure/organelles", div: "cell-division/mitosis-meiosis", phys: "plant-physiology/photosynthesis-respiration", gen: "genetics/mendel-dna", hum: "human-physiology/digestion-circulation", eco: "ecology/ecosystem-environment", micro: "microbiology/bacteria-virus-disease", tissue: "plant-anatomy/tissues", ang: "plant-diversity/angiosperm-gymnosperm", repro: "plant-reproduction/plant-reproduction", ani: "animal-diversity/animal-classification", model: "animal-anatomy/hydra-grasshopper-rohu", evo: "evolution/evolution" },
  en: { art: "articles/a-an-the", prep: "prepositions/common-prepositions", tense: "tenses/tense-usage", sva: "subject-verb-agreement/agreement-rules", syn: "vocabulary/synonyms-antonyms", idiom: "vocabulary/idioms-phrases", ows: "vocabulary/one-word-substitution", spell: "vocabulary/spelling", word: "vocabulary/word-meaning", voice: "voice-narration/voice-narration-change", gram: "grammar-usage/parts-of-speech" },
  bn: { lit: "literature/prose-poetry", gram: "grammar/word-formation", usage: "grammar/spelling-usage", voc: "vocabulary/synonyms-terms" },
  ict: { world: "ict-world/ict-basics", net: "communication-networking/networks", num: "number-system-logic/number-logic", web: "web-design-html/html", prog: "programming/c-programming", db: "database/database-basics" },
  mn: { anal: "reasoning/analogy-series" },
  gkb: { hist: "liberation-history/history-dates", geo: "national-symbols-geography/symbols-geo", dist: "districts-heritage/divisions-landmarks", lit: "literature-culture/authors-works", state: "constitution-society/state-people" },
  gki: { cap: "world-geography/capitals", ev: "world-events/world-history-orgs", civ: "civilization-philosophy/ancient-thinkers", media: "media-film/press-cinema" },
};
export function aliasToKey(alias) {
  const [s, t] = alias.split(".");
  if (!TOPIC[s]?.[t]) throw new Error(`unknown topic alias ${alias}`);
  return `${SUBJECT[s]}/${TOPIC[s][t]}`;
}

const DIFF = { e: "easy", m: "medium", h: "hard" };
const dir = fileURLToPath(new URL(".", import.meta.url));

/** [{ slug, title, label, year, batch, items: [{ no, key, stem, options, correct, explanation, public, difficulty }] }] */
export const papers = readdirSync(dir).filter((f) => f.endsWith(".txt")).sort().map((file) => {
  const p = { items: [] };
  readFileSync(dir + file, "utf8").split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const h = line.match(/^@(\w+) (.+)$/);
    if (h) { p[h[1]] = h[2].trim(); return; }
    const c = line.split(" ¦ ").map((x) => x.trim());
    if (c.length < 6 || c.length > 7 || !/^[a-f]$/.test(c[4])) throw new Error(`${file}:${i + 1} malformed question line`);
    const flags = c[6] ?? "";
    p.items.push({ no: c[0], key: aliasToKey(c[1]), stem: c[2], options: c[3].split(" ;; ").map((x) => x.trim()), correct: c[4].charCodeAt(0) - 97,
      explanation: c[5], public: flags.includes("P"), difficulty: DIFF[[...flags].find((x) => DIFF[x]) ?? "m"] });
  });
  return p;
});
