"use client";
import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/primitives";
import { bn } from "@/i18n/bn";
import { formatDateTime } from "@/shared/format";
import { cn } from "@/lib/cn";

type N = { id: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string };

export function Notifications({ initial }: { initial: N[] }) {
  const [items, setItems] = useState(initial);
  const unread = items.filter((i) => !i.read_at).length;

  async function markAll() {
    const ids = items.filter((i) => !i.read_at).map((i) => i.id);
    if (!ids.length) return;
    const now = new Date().toISOString();
    setItems((l) => l.map((i) => ({ ...i, read_at: i.read_at ?? now })));
    await createClient().from("notifications").update({ read_at: now }).in("id", ids);
  }
  async function markOne(id: string) {
    const now = new Date().toISOString();
    setItems((l) => l.map((i) => (i.id === id ? { ...i, read_at: i.read_at ?? now } : i)));
    await createClient().from("notifications").update({ read_at: now }).eq("id", id);
  }

  return (
    <Card className="p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg"><Bell className="size-5 text-brand-700" aria-hidden />{bn.dashboard.notifications}
          {unread ? <span className="rounded-full bg-accent-400 px-2 text-sm font-bold" aria-label={`${unread}টি অপঠিত`}>{unread}</span> : null}</h2>
        {unread ? <button type="button" onClick={markAll} className="text-sm font-semibold text-brand-700 hover:underline">{bn.dashboard.markAllRead}</button> : null}
      </div>
      {items.length ? (
        <ul className="divide-y divide-ink-100">
          {items.map((n) => (
            <li key={n.id} className={cn("py-2.5", !n.read_at && "font-medium")}>
              {n.link ? <Link href={n.link} onClick={() => markOne(n.id)} className="block hover:text-brand-700">{n.title}</Link> : <button type="button" onClick={() => markOne(n.id)} className="text-left">{n.title}</button>}
              {n.body ? <p className="text-sm font-normal text-ink-600">{n.body}</p> : null}
              <p className="text-xs font-normal text-ink-600">{formatDateTime(n.created_at)}</p>
            </li>
          ))}
        </ul>
      ) : <p className="text-ink-600">{bn.dashboard.noNotifications}</p>}
    </Card>
  );
}
