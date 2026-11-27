"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, inputClass } from "@/components/ui/kit";
import { ActionButton, Modal, useToast } from "@/components/ui/client";
import { checkTrxAction, fulfillRequestAction, setRequestStatusAction } from "@/app/actions/commerce";

const nowLocal = () => {
  const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};

export function RequestActions({ id, status, price, trx, itemType }: { id: string; status: string; price: number; trx: string | null; itemType: string }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(price));
  const [method, setMethod] = useState("bkash_manual");
  const [trxId, setTrxId] = useState(trx ?? "");
  const [paidAt, setPaidAt] = useState(nowLocal());
  const [expires, setExpires] = useState("");
  const [note, setNote] = useState("");
  const [dup, setDup] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const closed = ["fulfilled", "cancelled", "expired"].includes(status);
  if (closed) return <span className="text-ink-600">—</span>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {status === "pending" ? <ActionButton size="xs" variant="outline" label="Mark contacted" action={setRequestStatusAction.bind(null, id, "contacted", undefined)} onDone={() => router.refresh()} /> : null}
      <Button size="xs" onClick={() => setOpen(true)}>Record payment & fulfil</Button>
      <ActionButton size="xs" variant="ghost" label="Cancel" confirm="Cancel this request?" action={setRequestStatusAction.bind(null, id, "cancelled", undefined)} onDone={() => router.refresh()} />

      <Modal open={open} onClose={() => setOpen(false)} title="Record payment & grant access">
        <form className="space-y-3" onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await fulfillRequestAction({ request_id: id, amount, method, trx_id: trxId, paid_at: paidAt, note, expires_at: itemType === "batch" ? expires : "" });
            toast(r.message ?? (r.ok ? "Done" : "Failed"), r.ok ? "ok" : "error");
            if (r.ok) { setOpen(false); router.refresh(); }
          });
        }}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount (BDT)" htmlFor="amt"><input id="amt" type="number" min={0} required value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} /></Field>
            <Field label="Method" htmlFor="mth">
              <select id="mth" value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass}>
                <option value="bkash_manual">bKash (manual)</option><option value="nagad_manual">Nagad (manual)</option><option value="cash">Cash</option><option value="other">Other</option>
              </select>
            </Field>
          </div>
          <Field label="Transaction ID" htmlFor="trx" error={dup ? "This transaction ID is already recorded. Check before continuing." : undefined}>
            <input id="trx" value={trxId} onChange={(e) => { setTrxId(e.target.value); setDup(false); }} onBlur={async () => setDup((await checkTrxAction(trxId)).duplicate)} className={inputClass} autoComplete="off" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Paid at" htmlFor="pa"><input id="pa" type="datetime-local" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} className={inputClass} /></Field>
            {itemType === "batch" ? <Field label="Access until (optional)" htmlFor="ex" hint="Default: batch end + 7 days"><input id="ex" type="datetime-local" value={expires} onChange={(e) => setExpires(e.target.value)} className={inputClass} /></Field> : <div />}
          </div>
          <Field label="Note" htmlFor="nt"><textarea id="nt" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} /></Field>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Close</Button><Button type="submit" disabled={pending}>{pending ? "…" : "Record & grant"}</Button></div>
        </form>
      </Modal>
    </div>
  );
}
