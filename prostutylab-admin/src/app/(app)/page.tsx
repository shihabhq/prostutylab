import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { Card, PageHeader, Stat, LinkButton } from "@/components/ui/kit";
import { DailyArea, DailyBars } from "@/components/charts";
import { formatDateTime } from "@/shared/format";

type Kpis = {
  signups_30d: number; signups_today: number; active_subscribers: number; active_enrollments: number; pending_requests: number;
  oldest_pending_at: string | null; payments_30d: number; payments_month: number; requests_30d: number; fulfilled_30d: number;
  exams_upcoming: number; exams_live: number;
  attempts_by_day: { day: string; count: number }[]; payments_by_day: { day: string; amount: number }[]; signups_by_day: { day: string; count: number }[];
};
const nowMs = () => Date.now();
const n = (v: number) => new Intl.NumberFormat("en-US").format(v);

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ forbidden?: string }> }) {
  const { supabase, staff } = await requireStaff();
  const sp = await searchParams;
  const { data, error } = await supabase.rpc("get_admin_kpis");
  const k = data as unknown as Kpis | null;
  const age = k?.oldest_pending_at ? Math.floor((nowMs() - new Date(k.oldest_pending_at).getTime()) / 3600000) : null;
  const conv = k && k.requests_30d ? Math.round((k.fulfilled_30d / k.requests_30d) * 100) : null;

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" sub={`Welcome, ${staff.name}`} actions={staff.role !== "moderator" ? <LinkButton href="/requests">Open requests</LinkButton> : null} />
      {sp.forbidden ? <p className="rounded-lg bg-amber-50 p-3 text-accent-700" role="alert">Your role does not include that section.</p> : null}
      {error || !k ? <p className="rounded-lg bg-danger-50 p-3 text-danger-600">Could not load KPIs.</p> : (
        <>
          <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Signups today" value={n(k.signups_today)} sub={`${n(k.signups_30d)} in 30 days`} />
            <Stat label="Active subscribers" value={n(k.active_subscribers)} />
            <Stat label="Active enrollments" value={n(k.active_enrollments)} />
            <Stat label="Pending requests" value={n(k.pending_requests)} sub={age !== null ? `oldest: ${age}h` : "none waiting"} tone={k.pending_requests ? "warn" : undefined} />
            <Stat label="Payments this month" value={`৳${n(k.payments_month)}`} sub={`৳${n(k.payments_30d)} in 30 days`} />
            <Stat label="Request → fulfilled (30d)" value={conv !== null ? `${conv}%` : "—"} sub={`${n(k.fulfilled_30d)} of ${n(k.requests_30d)}`} />
            <Stat label="Exams upcoming" value={n(k.exams_upcoming)} />
            <Stat label="Exams live now" value={n(k.exams_live)} />
          </section>
          <section className="grid gap-4 lg:grid-cols-2">
            <Card className="p-4"><h2 className="mb-2 text-lg">Signups per day</h2><DailyArea label="Signups" rows={k.signups_by_day.map((r) => ({ day: r.day, value: r.count }))} /></Card>
            <Card className="p-4"><h2 className="mb-2 text-lg">Attempts per day</h2><DailyArea label="Attempts" color="#12B76A" rows={k.attempts_by_day.map((r) => ({ day: r.day, value: r.count }))} /></Card>
            <Card className="p-4 lg:col-span-2"><h2 className="mb-2 text-lg">Payments recorded (BDT)</h2><DailyBars money label="Payments" rows={k.payments_by_day.map((r) => ({ day: r.day, value: r.amount }))} /></Card>
          </section>
          {k.oldest_pending_at ? <p className="text-ink-600">Oldest open request since {formatDateTime(k.oldest_pending_at)}. <Link href="/requests" className="font-semibold text-brand-700 underline">Review</Link></p> : null}
        </>
      )}
    </div>
  );
}
