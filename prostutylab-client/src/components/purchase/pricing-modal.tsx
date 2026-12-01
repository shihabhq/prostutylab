"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/primitives";
import { createPurchaseRequest } from "@/app/actions/purchase";
import { formatPrice, toBn } from "@/shared/format";
import { waLink } from "@/lib/site";
import { bn } from "@/i18n/bn";
import { cn } from "@/lib/cn";

export interface PricingContext {
  batch?: { id: string; title: string; price: number } | null;
  plans: { id: string; name_bn: string; price_bdt: number; duration_days: number }[];
  bkash: string;
  whatsapp: string;
}

type Choice = { type: "batch" | "plan"; id: string; name: string; price: number };

export function PricingModal({ open, onClose, ctx }: { open: boolean; onClose: () => void; ctx: PricingContext }) {
  const choices: Choice[] = [
    ...(ctx.batch ? [{ type: "batch" as const, id: ctx.batch.id, name: ctx.batch.title, price: ctx.batch.price }] : []),
    ...ctx.plans.map((p) => ({ type: "plan" as const, id: p.id, name: p.name_bn, price: p.price_bdt })),
  ];
  const [sel, setSel] = useState(0);
  const [trx, setTrx] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ code: string; link: string } | null>(null);
  const [pending, start] = useTransition();
  const choice = choices[sel];

  function submit() {
    if (!choice) return;
    setError(null);
    if (choice.type === "plan") {
      // Subscription: no request form, just open WhatsApp with a ready message
      window.open(waLink(ctx.whatsapp, bn.pricing.waSubText(choice.name, formatPrice(choice.price))), "_blank", "noopener,noreferrer");
      onClose();
      return;
    }
    start(async () => {
      const res = await createPurchaseRequest({
        item_type: choice.type,
        batch_id: choice.type === "batch" ? choice.id : undefined,
        plan_id: choice.type === "plan" ? choice.id : undefined,
        trx_id: trx, note,
      });
      if (!res.ok) { setError(res.message); return; }
      const link = waLink(ctx.whatsapp, bn.pricing.waText(res.item, formatPrice(res.price), res.code));
      setDone({ code: res.code, link });
      window.open(link, "_blank", "noopener,noreferrer");
    });
  }

  return (
    <Dialog open={open} onClose={() => { onClose(); setDone(null); setError(null); }} title={done ? bn.pricing.doneTitle : bn.pricing.modalTitle}>
      {done ? (
        <div className="space-y-4">
          <p className="text-ink-600">{bn.pricing.doneBody}</p>
          <div className="rounded-xl bg-brand-50 p-4 text-center">
            <p className="text-sm text-ink-600">{bn.pricing.code}</p>
            <p className="font-heading text-3xl font-bold tracking-wider text-brand-800" translate="no">{done.code}</p>
          </div>
          <a href={done.link} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0f7a3d] px-5 py-2.5 font-semibold text-white hover:bg-[#0c6633]">
            <MessageCircle className="size-5" aria-hidden /> {bn.pricing.reopen}
          </a>
          <Link href="/dashboard/requests" className="block text-center font-semibold text-brand-700 hover:underline">{bn.pricing.myRequests}</Link>
        </div>
      ) : (
        <div className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="sr-only">{bn.pricing.modalTitle}</legend>
            {choices.map((c, i) => (
              <label key={`${c.type}-${c.id}`} className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                i === sel ? "border-brand-600 bg-brand-50" : "border-ink-300 hover:bg-ink-100/60",
              )}>
                <input type="radio" name="choice" className="mt-1.5 size-4 accent-[#067647]" checked={i === sel} onChange={() => setSel(i)} />
                <span className="flex-1">
                  <span className="block font-semibold">
                    {c.type === "batch" ? `${bn.pricing.onlyBatch}: ` : `${bn.pricing.monthly}: `}
                    <span className="text-brand-800">{formatPrice(c.price)}</span>
                  </span>
                  <span className="block text-sm text-ink-600">
                    {c.type === "batch" ? c.name : `${bn.pricing.monthlyDesc}${ctx.plans.find((p) => p.id === c.id) ? ` · ${toBn(ctx.plans.find((p) => p.id === c.id)!.duration_days)} দিন` : ""}`}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="rounded-xl bg-amber-50 p-3.5 text-sm text-ink-900">
            <p className="font-semibold">{bn.pricing.paymentNote}</p>
            {ctx.bkash ? <p className="mt-1.5 whitespace-pre-line text-ink-600">{ctx.bkash}</p> : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="trx" className="block text-sm font-semibold">{bn.pricing.trxLabel}</label>
            <input id="trx" value={trx} onChange={(e) => setTrx(e.target.value)} maxLength={40} placeholder={bn.pricing.trxHint}
              className={inputClass} autoComplete="off" translate="no" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="note" className="block text-sm font-semibold">{bn.pricing.noteLabel}</label>
            <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} className={inputClass} />
          </div>

          {error ? <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-danger-600">{error}</p> : null}
          <Button block variant="whatsapp" size="lg" onClick={submit} disabled={pending || !choice}>
            <MessageCircle className="size-5" aria-hidden />
            {pending ? bn.pricing.sending : bn.pricing.confirm}
          </Button>
          <p className="text-center text-sm text-ink-600">
            <Link href="/pricing" className="underline hover:text-brand-700">{bn.pricing.stepsTitle} দেখো</Link>
          </p>
        </div>
      )}
    </Dialog>
  );
}
