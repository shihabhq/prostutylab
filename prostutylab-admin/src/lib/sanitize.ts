import "server-only";
import sanitizeHtml from "sanitize-html";
import { tiptapToHtml, tiptapToText, normalizeText, type TiptapNode } from "@/shared/rich";

const KATEX_STYLES = /^(?:-?\d*\.?\d+(?:em|ex|px|%)?|auto|inherit|0)$/;
const styleProps = ["height", "width", "min-width", "vertical-align", "top", "left", "margin-left", "margin-right", "margin-top", "margin-bottom",
  "border-bottom-width", "border-right-width", "border-left-width", "padding-left", "padding-right", "padding-top", "padding-bottom", "bottom", "right"];
const allowedStyles: Record<string, RegExp[]> = Object.fromEntries(styleProps.map((p) => [p, [KATEX_STYLES]]));
allowedStyles["position"] = [/^(relative|absolute)$/];
allowedStyles["display"] = [/^(inline-block|inline|block)$/];
allowedStyles["color"] = [/^#[0-9a-f]{3,8}$/i];

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "strong", "em", "u", "sub", "sup", "ul", "ol", "li", "h2", "h3", "h4", "blockquote", "code", "hr",
    "table", "tbody", "thead", "tr", "th", "td", "img", "a", "span", "div",
    "svg", "path", "line", "g",
  ],
  allowedAttributes: {
    a: ["href", "rel", "target"],
    img: ["src", "alt", "loading", "decoding", "width", "height"],
    span: ["class", "style", "aria-hidden"],
    div: ["class", "style"],
    svg: ["xmlns", "width", "height", "viewBox", "preserveAspectRatio", "style"],
    path: ["d"], line: ["x1", "x2", "y1", "y2", "stroke-width", "stroke"], g: ["fill", "stroke"],
    th: ["colspan", "rowspan"], td: ["colspan", "rowspan"],
  },
  allowedClasses: { span: [/^(katex|mord|mbin|mrel|mopen|mclose|mpunct|minner|mop|mspace|mathnormal|mathbf|mathit|mathrm|mtight|msupsub|vlist|vlist-t|vlist-t2|vlist-r|vlist-s|pstrut|sizing|reset-size\d+|size\d+|mfrac|frac-line|nulldelimiter|sqrt|hide-tail|svg-align|base|strut|mult|accent|accent-body|overline|underline|stretchy|delimsizing|delimcenter|op-symbol|small-op|large-op|op-limits|brace-left|brace-right|mathsf|mathtt|textbf|textit|textrm|mathcal|mathbb|boldsymbol|amsrm|cancel|overlay|fbox|fcolorbox|mtable|col-align-[lcr]|arraycolsep|arraystretch|mspace|enclosing|math-inline|math-block|katex-html|fontsize-ensurer|cd-label-left|cd-label-right|cd-vert-arrow|cd-arrow-pad|vbox|thinbox|llap|rlap|clap|inner|fix|vertical-separator|mtight|mathdefault|boldsymbol|mord|delimsizinginner|wrap)$/], div: ["math-block"] },
  allowedStyles: { "*": allowedStyles },
  allowedSchemes: ["http", "https"],
  allowedSchemesByTag: { img: ["http", "https"], a: ["http", "https", "mailto"] },
  allowProtocolRelative: false,
  transformTags: { a: (tag, attribs) => ({ tagName: tag, attribs: { ...attribs, rel: "noopener noreferrer nofollow", target: "_blank" } }) },
  disallowedTagsMode: "discard",
};

export const sanitizeRich = (html: string) => sanitizeHtml(html, OPTIONS);

export interface BuiltRich { json: TiptapNode; html: string; text: string }

/** Tiptap JSON -> sanitised HTML (KaTeX pre-rendered) + plain text. */
export function buildRich(json: unknown): BuiltRich {
  const doc = (json && typeof json === "object" ? json : { type: "doc", content: [{ type: "paragraph" }] }) as TiptapNode;
  const html = sanitizeRich(tiptapToHtml(doc));
  return { json: doc, html, text: normalizeText(tiptapToText(doc)) };
}
