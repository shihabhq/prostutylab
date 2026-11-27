import { Node, mergeAttributes } from "@tiptap/core";
import katex from "katex";

function renderInto(el: HTMLElement, latex: string, display: boolean) {
  try {
    katex.render(latex || "\\square", el, { displayMode: display, throwOnError: false, output: "html", strict: "ignore" });
  } catch {
    el.textContent = latex;
  }
}

function makeMath(name: "inlineMath" | "blockMath", display: boolean) {
  return Node.create({
    name,
    group: display ? "block" : "inline",
    inline: !display,
    atom: true,
    selectable: true,
    draggable: true,
    addAttributes() { return { latex: { default: "" } }; },
    parseHTML() { return [{ tag: `${display ? "div" : "span"}[data-math="${name}"]` }]; },
    renderHTML({ HTMLAttributes }) { return [display ? "div" : "span", mergeAttributes({ "data-math": name }, HTMLAttributes)]; },
    addNodeView() {
      return ({ node, getPos, editor }) => {
        const dom = document.createElement(display ? "div" : "span");
        dom.className = display ? "math-block cursor-pointer" : "math-inline cursor-pointer rounded px-0.5 hover:bg-brand-50";
        dom.title = "Double-click to edit";
        renderInto(dom, String(node.attrs.latex ?? ""), display);
        dom.addEventListener("dblclick", () => {
          const next = window.prompt("LaTeX", String(node.attrs.latex ?? ""));
          const pos = typeof getPos === "function" ? getPos() : null;
          if (next !== null && pos !== null && pos !== undefined) {
            editor.view.dispatch(editor.view.state.tr.setNodeMarkup(pos, undefined, { latex: next }));
          }
        });
        return { dom };
      };
    },
  });
}

export const InlineMath = makeMath("inlineMath", false);
export const BlockMath = makeMath("blockMath", true);
