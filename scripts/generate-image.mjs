// AI image generation (Gemini image models). Falls back with a clear message when the key has no image access.
// Usage: node scripts/generate-image.mjs --prompt "<text>" --out <path> [--aspect 16:9] [--width 1600] [--avif] [--list]
// Every successful run is appended to docs/image-prompts.md so images can be regenerated consistently.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ROOT, loadEnv } from "./_env.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith("--") ? [...a, [v.slice(2), all[i + 1]?.startsWith("--") || all[i + 1] === undefined ? true : all[i + 1]]] : a), []));
const env = loadEnv();
const key = env.GEMINI_API_KEY;
const STYLE = "flat vector illustration, soft gradients, fresh green (#079455, #12B76A) and mint palette with warm amber (#FDB022) accents, modern, clean, friendly, white background, no text, no letters, no logos";
const base = "https://generativelanguage.googleapis.com/v1beta";

if (!key) { console.error("GEMINI_API_KEY missing. Use SVG illustrations and the prompts in docs/image-prompts.md."); process.exit(2); }

if (args.list) {
  const r = await fetch(`${base}/models?pageSize=200`, { headers: { "x-goog-api-key": key } });
  const j = await r.json();
  console.log((j.models ?? []).filter((m) => /image/i.test(m.name)).map((m) => m.name).join("\n") || JSON.stringify(j).slice(0, 300));
  process.exit(0);
}

if (!args.prompt || !args.out) { console.error('Usage: --prompt "<text>" --out <path> [--aspect 16:9] [--width 1600]'); process.exit(1); }
const model = env.IMAGE_MODEL || "gemini-3.1-flash-image";
const aspect = args.aspect || "16:9";
const width = Number(args.width) || 1600;

const res = await fetch(`${base}/models/${model}:generateContent`, {
  method: "POST",
  headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
  body: JSON.stringify({
    contents: [{ parts: [{ text: `${args.prompt}. ${STYLE}` }] }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: aspect } },
  }),
});
const body = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`Gemini returned ${res.status}: ${(body.error?.message ?? "").slice(0, 240)}`);
  console.error("If this is a quota/billing error, the key has no image access: use SVG art or generate images elsewhere (see docs/image-prompts.md).");
  process.exit(1);
}
const part = body.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
if (!part) { console.error("No image in the response."); process.exit(1); }

const out = path.resolve(args.out);
fs.mkdirSync(path.dirname(out), { recursive: true });
const raw = Buffer.from(part.inlineData.data, "base64");
const img = sharp(raw).resize({ width, withoutEnlargement: true });
const webp = out.replace(/\.[a-z0-9]+$/i, "") + ".webp";
await img.clone().webp({ quality: 82 }).toFile(webp);
if (args.avif) await img.clone().avif({ quality: 55 }).toFile(webp.replace(/\.webp$/, ".avif"));
fs.appendFileSync(path.join(ROOT, "docs", "image-prompts.md"), `\n- \`${path.relative(ROOT, webp).replace(/\\/g, "/")}\` — model \`${model}\`, ${aspect}: ${args.prompt}\n`);
console.log("saved", path.relative(ROOT, webp));
