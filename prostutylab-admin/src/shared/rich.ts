// GENERATED FROM /shared. DO NOT EDIT HERE.
// Rich-content helpers shared by both apps and the seed scripts:
// Tiptap JSON -> HTML (KaTeX pre-rendered), plain-text extraction, authoring markup, content hash.
import katex from "katex";

export type TiptapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderMath(latex: string, display: boolean): string {
  try {
    return katex.renderToString(latex, { displayMode: display, throwOnError: false, output: "html", strict: "ignore" });
  } catch {
    return esc(latex);
  }
}

const safeUrl = (u: unknown) => {
  const s = String(u ?? "");
  return /^(https?:\/\/|\/)/i.test(s) ? s : "";
};

function renderText(n: TiptapNode): string {
  let html = esc(n.text ?? "");
  for (const m of n.marks ?? []) {
    switch (m.type) {
      case "bold": html = `<strong>${html}</strong>`; break;
      case "italic": html = `<em>${html}</em>`; break;
      case "underline": html = `<u>${html}</u>`; break;
      case "subscript": html = `<sub>${html}</sub>`; break;
      case "superscript": html = `<sup>${html}</sup>`; break;
      case "code": html = `<code>${html}</code>`; break;
    }
  }
  return html;
}

export function tiptapToHtml(node: TiptapNode | null | undefined): string {
  if (!node) return "";
  const kids = () => (node.content ?? []).map(tiptapToHtml).join("");
  switch (node.type) {
    case "doc": return kids();
    case "paragraph": return `<p>${kids()}</p>`;
    case "heading": {
      const l = Math.min(Math.max(Number(node.attrs?.level ?? 3), 2), 4);
      return `<h${l}>${kids()}</h${l}>`;
    }
    case "text": return renderText(node);
    case "hardBreak": return "<br>";
    case "bulletList": return `<ul>${kids()}</ul>`;
    case "orderedList": return `<ol>${kids()}</ol>`;
    case "listItem": return `<li>${kids()}</li>`;
    case "blockquote": return `<blockquote>${kids()}</blockquote>`;
    case "horizontalRule": return "<hr>";
    case "table": return `<table><tbody>${kids()}</tbody></table>`;
    case "tableRow": return `<tr>${kids()}</tr>`;
    case "tableHeader": return `<th>${kids()}</th>`;
    case "tableCell": return `<td>${kids()}</td>`;
    case "image": {
      const src = safeUrl(node.attrs?.src);
      if (!src) return "";
      const alt = esc(String(node.attrs?.alt ?? ""));
      return `<img src="${esc(src)}" alt="${alt}" loading="lazy" decoding="async">`;
    }
    case "inlineMath": return `<span class="math-inline">${renderMath(String(node.attrs?.latex ?? ""), false)}</span>`;
    case "blockMath": return `<div class="math-block">${renderMath(String(node.attrs?.latex ?? ""), true)}</div>`;
    default: return kids();
  }
}

export function tiptapToText(node: TiptapNode | null | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  if (node.type === "inlineMath" || node.type === "blockMath") return String(node.attrs?.latex ?? "");
  const parts = (node.content ?? []).map(tiptapToText);
  const sep = ["doc", "bulletList", "orderedList", "table", "tableRow"].includes(node.type) ? " " : "";
  const joined = parts.join(sep);
  return ["paragraph", "heading", "listItem"].includes(node.type) ? joined + " " : joined;
}

export const normalizeText = (s: string) => s.replace(/\s+/g, " ").trim();

/** cyrb53 hash -> hex. Not cryptographic; used for duplicate detection only. */
export function contentHash(text: string): string {
  const str = normalizeText(text).toLowerCase().replace(/[\s\p{P}]+/gu, "");
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

// ---------- Authoring markup (seed data, CSV import) ----------
// $latex$ inline math, $$latex$$ block math, x_{2} subscript, x^{2} superscript,
// **bold**, blank line = new paragraph, single newline = line break.
function inlineNodes(text: string): TiptapNode[] {
  const out: TiptapNode[] = [];
  const re = /\$([^$]+)\$|_\{([^}]*)\}|\^\{([^}]*)\}|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const pushText = (t: string, marks?: TiptapNode["marks"]) => {
    if (!t) return;
    t.split("\n").forEach((line, i) => {
      if (i > 0) out.push({ type: "hardBreak" });
      if (line) out.push(marks ? { type: "text", text: line, marks } : { type: "text", text: line });
    });
  };
  while ((m = re.exec(text))) {
    pushText(text.slice(last, m.index));
    if (m[1] !== undefined) out.push({ type: "inlineMath", attrs: { latex: m[1] } });
    else if (m[2] !== undefined) pushText(m[2], [{ type: "subscript" }]);
    else if (m[3] !== undefined) pushText(m[3], [{ type: "superscript" }]);
    else if (m[4] !== undefined) pushText(m[4], [{ type: "bold" }]);
    last = m.index + m[0].length;
  }
  pushText(text.slice(last));
  return out;
}

export function markupToDoc(markup: string): TiptapNode {
  const blocks = markup.trim().split(/\n{2,}/).filter(Boolean);
  const content: TiptapNode[] = blocks.map((b) => {
    const bm = b.trim().match(/^\$\$([\s\S]+)\$\$$/);
    if (bm) return { type: "blockMath", attrs: { latex: bm[1].trim() } };
    return { type: "paragraph", content: inlineNodes(b.trim()) };
  });
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

export function markupToRich(markup: string): { json: TiptapNode; html: string; text: string } {
  const json = markupToDoc(markup);
  return { json, html: tiptapToHtml(json), text: normalizeText(tiptapToText(json)) };
}
