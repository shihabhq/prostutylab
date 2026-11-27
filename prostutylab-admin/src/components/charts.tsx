"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type P = { day: string; value: number };
const tick = { fontSize: 12, fill: "#475467" };

function fill(rows: { day: string; value: number }[], days = 30): P[] {
  const map = new Map(rows.map((r) => [r.day, r.value]));
  const out: P[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(d);
    out.push({ day: key.slice(5), value: map.get(key) ?? 0 });
  }
  return out;
}

export function DailyArea({ rows, label, color = "#079455" }: { rows: P[]; label: string; color?: string }) {
  const data = fill(rows);
  return (
    <div className="h-56 w-full" role="img" aria-label={`${label}: last 30 days`}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <defs><linearGradient id={`g-${label}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.35} /><stop offset="1" stopColor={color} stopOpacity={0.02} /></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
          <XAxis dataKey="day" tick={tick} interval={4} /><YAxis tick={tick} allowDecimals={false} />
          <Tooltip formatter={(v) => [v as number, label]} />
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#g-${label})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailyBars({ rows, label, color = "#FDB022", money = false }: { rows: P[]; label: string; color?: string; money?: boolean }) {
  const data = fill(rows);
  return (
    <div className="h-56 w-full" role="img" aria-label={`${label}: last 30 days`}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -8, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
          <XAxis dataKey="day" tick={tick} interval={4} /><YAxis tick={tick} allowDecimals={false} />
          <Tooltip formatter={(v) => [money ? `৳${v}` : (v as number), label]} />
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Histogram({ buckets }: { buckets: { from: number; to: number; count: number }[] }) {
  const data = buckets.map((b) => ({ name: `${b.from}–${b.to}%`, value: b.count }));
  return (
    <div className="h-56 w-full" role="img" aria-label="Score distribution">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
          <XAxis dataKey="name" tick={tick} interval={0} angle={-30} textAnchor="end" height={50} /><YAxis tick={tick} allowDecimals={false} />
          <Tooltip /><Bar dataKey="value" fill="#12B76A" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
