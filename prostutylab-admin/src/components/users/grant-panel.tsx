"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, inputClass } from "@/components/ui/kit";
import { Modal, useToast } from "@/components/ui/client";
import { grantEnrollmentAction, grantSubscriptionAction, updateUserAction } from "@/app/actions/commerce";

type Opt = { id: string; label: string };

export function GrantPanel({ userId, batches, plans }: { userId: string; batches: Opt[]; plans: (Opt & { days: number })[] }) {
  const [mode, setMode] = useState<"batch" | "plan" | null>(null);
  const [target, setTarget] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bkash_manual");
  const [trx, setTrx] = useState("");
  const [days, setDays] = useState("");
  const [expires, setExpires] = useState("");
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const base = { user_id: userId, amount, method, trx_id: trx, note };
      const r = mode === "batch"
        ? await grantEnrollmentAction({ ...base, batch_id: target, expires_at: expires })
        : await grantSubscriptionAction({ ...base, plan_id: target, days });
      toast(r.message ?? (r.ok ? "Done" : "Failed"), r.ok ? "ok" : "error");
      if (r.ok) { setMode(null); router.refresh(); }
    });
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => { setMode("batch"); setTarget(batches[0]?.id ?? ""); }}>Grant batch</Button>
        <Button variant="secondary" onClick={() => { setMode("plan"); setTarget(plans[0]?.id ?? ""); setDays(plans[0] ? String(plans[0].days) : ""); }}>Grant / extend subscription</Button>
      </div>
      <Modal open={mode !== null} onClose={() => setMode(null)} title={mode === "batch" ? "Grant batch enrollment" : "Grant or extend subscription"}>
        <form onSubmit={submit} className="space-y-3">
          <Field label={mode === "batch" ? "Batch" : "Plan"} htmlFor="tg">
            <select id="tg" value={target} onChange={(e) => { setTarget(e.target.value); const p = plans.find((x) => x.id === e.target.value); if (p) setDays(String(p.days)); }} className={inputClass} required>
              {(mode === "batch" ? batches : plans).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </Field>
          {mode === "plan" ? <Field label="Days" htmlFor="dy" hint="Extends from the current end date if already active"><input id="dy" type="number" min={1} value={days} onChange={(e) => setDays(e.target.value)} className={inputClass} /></Field> : <Field label="Access until (optional)" htmlFor="ex" hint="Default: batch end + 7 days"><input id="ex" type="datetime-local" value={expires} onChange={(e) => setExpires(e.target.value)} className={inputClass} /></Field>}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount paid (BDT)" htmlFor="am" hint="Leave empty for complimentary"><input id="am" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} /></Field>
            <Field label="Method" htmlFor="me"><select id="me" value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass}><option value="bkash_manual">bKash</option><option value="nagad_manual">Nagad</option><option value="cash">Cash</option><option value="other">Other</option></select></Field>
          </div>
          {amount ? <Field label="Transaction ID" htmlFor="tx"><input id="tx" value={trx} onChange={(e) => setTrx(e.target.value)} className={inputClass} /></Field> : null}
          <Field label="Note" htmlFor="nt"><input id="nt" value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} /></Field>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setMode(null)}>Close</Button><Button type="submit" disabled={pending}>{pending ? "…" : "Grant"}</Button></div>
        </form>
      </Modal>
    </>
  );
}

export function UserNoteForm({ userId, note, show }: { userId: string; note: string; show: boolean }) {
  const [n, setN] = useState(note);
  const [s, setS] = useState(show);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await updateUserAction(userId, { admin_note: n, show_on_leaderboard: s }); toast(r.message ?? "Saved", r.ok ? "ok" : "error"); }); }}>
      <Field label="Admin note (private)" htmlFor="an"><textarea id="an" rows={3} value={n} onChange={(e) => setN(e.target.value)} className={inputClass} /></Field>
      <label className="flex items-center gap-2"><input type="checkbox" checked={s} onChange={(e) => setS(e.target.checked)} className="size-4 accent-brand-700" /> Show on public leaderboards</label>
      <Button type="submit" size="sm" disabled={pending}>{pending ? "…" : "Save"}</Button>
    </form>
  );
}
