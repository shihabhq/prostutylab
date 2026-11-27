"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./kit";
import type { VariantProps } from "class-variance-authority";
import type { buttonStyles } from "./kit";

// ---- toast ----
type T = { id: number; text: string; tone: "ok" | "error" };
const ToastCtx = createContext<(text: string, tone?: T["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<T[]>([]);
  const push = useCallback((text: string, tone: T["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l, { id, text, tone }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 5000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div key={t.id} role="status" className={cn("pointer-events-auto max-w-md rounded-lg px-4 py-2.5 text-base font-medium shadow-lift", t.tone === "ok" ? "bg-brand-800 text-white" : "bg-danger-600 text-white")}>{t.text}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ---- modal ----
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={cn("m-auto w-[calc(100%-1.5rem)] rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-ink-900/50 max-h-[92dvh] overflow-y-auto", wide ? "max-w-3xl" : "max-w-lg")}>
      {open ? (
        <div className="p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-xl">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-600 hover:bg-ink-100"><X className="size-5" /></button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}

/** Runs a server action with toast feedback; confirm optional. */
export function ActionButton({
  action, label, confirm, variant, size, onDone, className, successText,
}: {
  action: () => Promise<{ ok: boolean; message?: string }>; label: React.ReactNode; confirm?: string; successText?: string;
  variant?: VariantProps<typeof buttonStyles>["variant"]; size?: VariantProps<typeof buttonStyles>["size"]; onDone?: () => void; className?: string;
}) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <Button variant={variant} size={size} className={className} disabled={pending}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const r = await action();
          toast(r.message ?? (r.ok ? (successText ?? "Done") : "Failed"), r.ok ? "ok" : "error");
          if (r.ok) onDone?.();
        });
      }}>
      {pending ? "…" : label}
    </Button>
  );
}
