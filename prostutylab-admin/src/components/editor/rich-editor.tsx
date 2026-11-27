"use client";
import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Table, TableRow, TableCell, TableHeader } from "@tiptap/extension-table";
import { Bold, Italic, Underline as UIcon, List, ListOrdered, Subscript as SubI, Superscript as SupI, Sigma, ImagePlus, Table2, Heading2, Undo2, Redo2 } from "lucide-react";
import "katex/dist/katex.min.css";
import { InlineMath, BlockMath } from "./math";
import { uploadMediaAction } from "@/app/actions/media";
import { useToast } from "@/components/ui/client";
import { cn } from "@/lib/cn";

type Props = {
  value: JSONContent | null | undefined;
  onChange: (json: JSONContent) => void;
  placeholder?: string;
  compact?: boolean;
  label: string;
  bucket?: "question-media" | "public-assets";
  minHeight?: number;
  onFocusChange?: (focused: boolean) => void;
};

function ToolButton({ title, active, onClick, children }: { title: string; active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" title={title} aria-label={title} aria-pressed={!!active} onClick={onClick}
      className={cn("grid size-8 place-items-center rounded-md text-ink-900 hover:bg-ink-100 disabled:opacity-40", active && "bg-brand-100 text-brand-800")}>{children}</button>
  );
}

export function RichEditor({ value, onChange, placeholder, compact, label, bucket = "question-media", minHeight, onFocusChange }: Props) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(file: File): Promise<string | null> {
    setBusy(true);
    const fd = new FormData();
    fd.set("file", file); fd.set("bucket", bucket);
    const r = await uploadMediaAction(fd);
    setBusy(false);
    if (!r.ok) { toast(r.message, "error"); return null; }
    return r.url;
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false, codeBlock: false }),
      Subscript, Superscript, InlineMath, BlockMath,
      Image.configure({ inline: true, HTMLAttributes: { loading: "lazy" } }),
      Table.configure({ resizable: false }), TableRow, TableHeader, TableCell,
      Placeholder.configure({ placeholder: placeholder ?? "Type here…" }),
    ],
    content: value ?? undefined,
    editorProps: {
      attributes: { class: cn("rich outline-none px-3 py-2", compact ? "min-h-[2.5rem]" : "min-h-[7rem]"), "aria-label": label, role: "textbox", "aria-multiline": "true" },
      handlePaste(_v, event) {
        const f = Array.from(event.clipboardData?.files ?? []).find((x) => x.type.startsWith("image/"));
        if (!f) return false;
        event.preventDefault();
        void upload(f).then((url) => url && editor?.chain().focus().setImage({ src: url }).run());
        return true;
      },
      handleDrop(_v, event) {
        const f = Array.from((event as DragEvent).dataTransfer?.files ?? []).find((x) => x.type.startsWith("image/"));
        if (!f) return false;
        event.preventDefault();
        void upload(f).then((url) => url && editor?.chain().focus().setImage({ src: url }).run());
        return true;
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getJSON()),
    onFocus: () => onFocusChange?.(true),
    onBlur: () => onFocusChange?.(false),
  });

  // reset content when a different record is loaded
  const first = useRef(true);
  useEffect(() => {
    if (!editor) return;
    if (first.current) { first.current = false; return; }
    const cur = JSON.stringify(editor.getJSON());
    if (value && JSON.stringify(value) !== cur) editor.commands.setContent(value, { emitUpdate: false });
  }, [value, editor]);

  if (!editor) return <div className="min-h-10 rounded-lg border border-ink-300 bg-white" aria-busy />;

  return (
    <div className="overflow-hidden rounded-lg border border-ink-300 bg-white focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200">
      <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap items-center gap-0.5 border-b border-ink-100 bg-surface px-1.5 py-1">
        <ToolButton title="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className="size-4" /></ToolButton>
        <ToolButton title="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className="size-4" /></ToolButton>
        <ToolButton title="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><UIcon className="size-4" /></ToolButton>
        <ToolButton title="Subscript" active={editor.isActive("subscript")} onClick={() => editor.chain().focus().toggleSubscript().run()}><SubI className="size-4" /></ToolButton>
        <ToolButton title="Superscript" active={editor.isActive("superscript")} onClick={() => editor.chain().focus().toggleSuperscript().run()}><SupI className="size-4" /></ToolButton>
        <ToolButton title="Inline math (LaTeX)" onClick={() => { const l = window.prompt("LaTeX (inline), e.g. \\frac{a}{b}"); if (l) editor.chain().focus().insertContent({ type: "inlineMath", attrs: { latex: l } }).run(); }}><Sigma className="size-4" /></ToolButton>
        {!compact ? <ToolButton title="Block math (LaTeX)" onClick={() => { const l = window.prompt("LaTeX (block)"); if (l) editor.chain().focus().insertContent({ type: "blockMath", attrs: { latex: l } }).run(); }}><span className="text-xs font-bold">Σ□</span></ToolButton> : null}
        {!compact ? <>
          <ToolButton title="Heading" active={editor.isActive("heading")} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading2 className="size-4" /></ToolButton>
          <ToolButton title="Bulleted list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List className="size-4" /></ToolButton>
          <ToolButton title="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className="size-4" /></ToolButton>
          <ToolButton title="Insert table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 className="size-4" /></ToolButton>
        </> : null}
        <ToolButton title={busy ? "Uploading…" : "Insert image"} onClick={() => fileRef.current?.click()}><ImagePlus className="size-4" /></ToolButton>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { const url = await upload(f); if (url) editor.chain().focus().setImage({ src: url }).run(); } }} />
        <span className="mx-1 h-5 w-px bg-ink-100" />
        <ToolButton title="Undo" onClick={() => editor.chain().focus().undo().run()}><Undo2 className="size-4" /></ToolButton>
        <ToolButton title="Redo" onClick={() => editor.chain().focus().redo().run()}><Redo2 className="size-4" /></ToolButton>
      </div>
      <div style={minHeight ? { minHeight } : undefined}><EditorContent editor={editor} /></div>
    </div>
  );
}
