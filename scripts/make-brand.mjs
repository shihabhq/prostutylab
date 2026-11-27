// Builds hand-written SVG logo assets (text outlined to paths with HarfBuzz) and raster icons.
// Fonts are read from .scratch/fonts (Outfit for Latin, Anek Bangla for Bengali; both OFL).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import * as hb from "harfbuzzjs";
import { ROOT } from "./_env.mjs";

const fontsDir = path.join(ROOT, ".scratch", "fonts");
function loadFont(file, vars) {
  const buf = fs.readFileSync(path.join(fontsDir, file));
  const blob = new hb.Blob(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const face = new hb.Face(blob);
  const font = new hb.Font(face);
  if (vars) font.setVariations(Object.entries(vars).map(([k, v]) => new hb.Variation(k, v)));
  return { font, upem: face.upem };
}
const outfit = (w) => loadFont("outfit.ttf", { wght: w });
const anek = (w) => loadFont("anek.ttf", { wght: w, wdth: 100 });

/** returns { d, width } for text laid out at font size `size`, baseline at y=0 */
function textPath({ font, upem }, text, size, lang) {
  const buf = new hb.Buffer();
  buf.addText(text);
  buf.guessSegmentProperties();
  if (lang) buf.setLanguage(lang);
  hb.shape(font, buf);
  const infos = buf.getGlyphInfos();
  const pos = buf.getGlyphPositions();
  const s = size / upem;
  let x = 0;
  let d = "";
  infos.forEach((g, i) => {
    const p = font.glyphToPath(g.codepoint);
    if (p) {
      const tx = (x + pos[i].xOffset) * s;
      const ty = -pos[i].yOffset * s;
      d += transformPath(p, s, tx, ty);
    }
    x += pos[i].xAdvance;
  });
  return { d, width: x * s };
}

// apply scale (y flipped) + translate to an absolute-coordinate SVG path
function transformPath(p, s, tx, ty) {
  const tokens = p.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  let out = "";
  let i = 0;
  const f = (n) => Number(n.toFixed(2));
  while (i < tokens.length) {
    const cmd = tokens[i++];
    out += cmd;
    const take = { M: 2, L: 2, Q: 4, C: 6, Z: 0, H: 1, V: 1 }[cmd.toUpperCase()] ?? 0;
    const nums = [];
    for (let k = 0; k < take; k++) nums.push(Number(tokens[i++]));
    if (cmd === "Z" || cmd === "z") continue;
    const pts = [];
    if (cmd === "H") pts.push(f(nums[0] * s + tx));
    else if (cmd === "V") pts.push(f(-nums[0] * s + ty));
    else for (let k = 0; k < nums.length; k += 2) pts.push(f(nums[k] * s + tx), f(-nums[k + 1] * s + ty));
    out += pts.join(" ");
  }
  return out;
}

const C = { b50: "#ECFDF3", b200: "#A6F4C5", b500: "#12B76A", b600: "#079455", b700: "#067647", b800: "#085D3A", b900: "#074D31", acc: "#FDB022", ink: "#101828" };

function markInner({ bg, fg, check, liquid = 0.28, rx = 16 }) {
  return `<rect width="64" height="64" rx="${rx}" fill="${bg}"/>
<path d="M20 41h24l2.4 3.8a4.2 4.2 0 0 1-3.7 6.2H21.3a4.2 4.2 0 0 1-3.7-6.2z" fill="${fg}" fill-opacity="${liquid}"/>
<path d="M25.5 12h13" stroke="${fg}" stroke-width="3.6" stroke-linecap="round" fill="none"/>
<path d="M27.5 12.5v13.7L17.6 44.6A4.2 4.2 0 0 0 21.3 51h21.4a4.2 4.2 0 0 0 3.7-6.4L36.5 26.2V12.5" stroke="${fg}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M25.2 41.8l5.2 5.1L40.2 35.6" stroke="${check}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}
const markSvg = (o) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="ProstutyLab">${markInner(o)}</svg>\n`;

const brandDir = path.join(ROOT, "shared", "brand");
fs.mkdirSync(brandDir, { recursive: true });
const write = (name, text) => fs.writeFileSync(path.join(brandDir, name), text);

const greenMark = { bg: C.b600, fg: "#FFFFFF", check: C.acc };
const whiteMark = { bg: "#FFFFFF", fg: C.b600, check: C.acc };

write("logo-mark.svg", markSvg(greenMark));

// full wordmark
function fullLockup({ mark, c1, c2, label }) {
  const f = outfit(650);
  const size = 40;
  const a = textPath(f, "Prostuty", size);
  const b = textPath(f, "Lab", size);
  const h = 64;
  const textX = 64 + 14;
  const baseline = 44;
  const labelPart = label
    ? (() => { const l = textPath(outfit(500), label, 14); return { l, w: l.width }; })() : null;
  const width = textX + a.width + b.width + 2 + (labelPart ? labelPart.w + 16 : 0);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(width)} ${h}" width="${Math.ceil(width)}" height="${h}" role="img" aria-label="ProstutyLab">
<g>${markInner(mark)}</g>
<path transform="translate(${textX} ${baseline})" d="${a.d}" fill="${c1}"/>
<path transform="translate(${textX + a.width + 1} ${baseline})" d="${b.d}" fill="${c2}"/>
${labelPart ? `<path transform="translate(${textX + a.width + b.width + 14} ${baseline})" d="${labelPart.l.d}" fill="${c1}" fill-opacity=".7"/>` : ""}
</svg>\n`;
}
write("logo-full.svg", fullLockup({ mark: greenMark, c1: C.ink, c2: C.b600 }));
write("logo-full-white.svg", fullLockup({ mark: whiteMark, c1: "#FFFFFF", c2: C.b200 }));
write("logo-admin.svg", fullLockup({ mark: greenMark, c1: C.ink, c2: C.b600, label: "ADMIN" }));

// Bengali lockup
{
  const f = anek(700);
  const t = textPath(f, "প্রস্তুতি ল্যাব", 34, "bn");
  const textX = 64 + 14;
  const width = Math.ceil(textX + t.width + 4);
  write("logo-bn.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 64" width="${width}" height="64" role="img" aria-label="প্রস্তুতি ল্যাব">
<g>${markInner(greenMark)}</g>
<path transform="translate(${textX} 44)" d="${t.d}" fill="${C.b700}"/>
</svg>\n`);
}

// brand pattern (subtle dots, flasks, checks)
write("pattern.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
<g fill="none" stroke="#079455" stroke-opacity=".10" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<path d="M14 18l4 4 8-8"/><path d="M62 70l4 4 8-8"/>
<path d="M66 14v8l-6 11a2 2 0 0 0 1.8 3h12.4a2 2 0 0 0 1.8-3l-6-11v-8m-4 0h8"/>
<path d="M20 64v6l-4.5 8a1.5 1.5 0 0 0 1.3 2.2h9.4a1.5 1.5 0 0 0 1.3-2.2L22.5 70v-6m-3 0h6"/>
</g>
<g fill="#12B76A" fill-opacity=".12"><circle cx="40" cy="12" r="2"/><circle cx="84" cy="52" r="2"/><circle cx="46" cy="52" r="1.6"/><circle cx="8" cy="40" r="1.6"/><circle cx="82" cy="88" r="2"/><circle cx="44" cy="88" r="1.6"/></g>
</svg>\n`);

// ---- raster assets ----
const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();
const markPlain = markSvg(greenMark);
const out = path.join(brandDir);
fs.writeFileSync(path.join(out, "icon.png"), await png(markPlain, 512));
fs.writeFileSync(path.join(out, "apple-icon.png"), await png(markSvg({ ...greenMark, rx: 0 }), 180));
fs.writeFileSync(path.join(out, "icon-192.png"), await png(markPlain, 192));
fs.writeFileSync(path.join(out, "icon-512.png"), await png(markPlain, 512));
// maskable: full-bleed background, mark within the 80% safe zone
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${C.b600}"/><g transform="translate(9.6 9.6) scale(.7)">${markInner({ bg: "none", fg: "#FFFFFF", check: C.acc })}</g></svg>`;
fs.writeFileSync(path.join(out, "icon-maskable-512.png"), await png(maskable, 512));

// favicon.ico (16/32/48 PNG-in-ICO)
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => png(markPlain, s)));
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = Buffer.concat(pngs.map((p, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(sizes[i], 0); e.writeUInt8(sizes[i], 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
  e.writeUInt32LE(p.length, 8); e.writeUInt32LE(offset, 12); offset += p.length; return e;
}));
fs.writeFileSync(path.join(out, "favicon.ico"), Buffer.concat([header, dir, ...pngs]));

// default OG image 1200x630
{
  const f = outfit(650);
  const big = 92;
  const a = textPath(f, "Prostuty", big);
  const b = textPath(f, "Lab", big);
  const tag = textPath(outfit(400), "MCQ exam practice for admission, HSC, SSC and job tests", 34);
  const total = 150 + 28 + a.width + b.width;
  const x0 = (1200 - total) / 2;
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.b800}"/><stop offset="1" stop-color="${C.b600}"/></linearGradient>
<pattern id="p" width="96" height="96" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2" stroke-linecap="round"><path d="M14 18l4 4 8-8"/><path d="M62 70l4 4 8-8"/><path d="M66 14v8l-6 11a2 2 0 0 0 1.8 3h12.4a2 2 0 0 0 1.8-3l-6-11v-8m-4 0h8"/></g></pattern></defs>
<rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#p)"/>
<g transform="translate(${x0} 190) scale(2.34)">${markInner(whiteMark)}</g>
<path transform="translate(${x0 + 150 + 28} 330)" d="${a.d}" fill="#fff"/>
<path transform="translate(${x0 + 150 + 28 + a.width + 2} 330)" d="${b.d}" fill="${C.b200}"/>
<path transform="translate(${(1200 - tag.width) / 2} 450)" d="${tag.d}" fill="#fff" fill-opacity=".9"/>
</svg>`;
  fs.writeFileSync(path.join(out, "og-default.png"), await sharp(Buffer.from(og)).png().toBuffer());
}
console.log("brand assets written to shared/brand");
