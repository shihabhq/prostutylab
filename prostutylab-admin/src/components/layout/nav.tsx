"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BarChart3, BookOpen, CalendarClock, ClipboardList, FileText, GraduationCap, HelpCircle, LayoutGrid, ListChecks, LogOut, Mail,
  Menu, Settings, ShieldCheck, ScrollText, Tag, Trophy, Users, X, Bell, ReceiptText, Layers,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { logoutAction } from "@/app/actions/auth";

const ICONS = { dash: BarChart3, req: ReceiptText, users: Users, batches: GraduationCap, exams: CalendarClock, questions: HelpCircle, taxonomy: Layers, practice: ListChecks,
  plans: Tag, board: Trophy, content: FileText, waitlist: Bell, outbox: Mail, settings: Settings, admins: ShieldCheck, audit: ScrollText, grid: LayoutGrid, book: BookOpen, clip: ClipboardList };

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; min?: "admin" | "super_admin" };

export function AdminNav({ items, name, role }: { items: NavItem[]; name: string; role: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const body = (
    <nav aria-label="Main" className="flex h-full flex-col">
      <div className="px-4 py-4"><Image src="/brand/logo-admin.svg" alt="ProstutyLab Admin" width={170} height={42} className="h-9 w-auto" /></div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {items.map(({ href, label, icon }) => {
          const Icon = ICONS[icon];
          const active = href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
          return (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                className={cn("flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium", active ? "bg-brand-700 text-white" : "text-ink-900 hover:bg-brand-50")}>
                <Icon className="size-[18px]" aria-hidden />{label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-ink-100 p-3 text-sm">
        <p className="truncate font-semibold">{name}</p>
        <p className="mb-2 text-ink-600">{role.replace("_", " ")}</p>
        <form action={logoutAction}><button type="submit" className="inline-flex items-center gap-1.5 text-ink-600 hover:text-ink-900"><LogOut className="size-4" aria-hidden />Sign out</button></form>
      </div>
    </nav>
  );
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-ink-100 bg-white lg:block">{body}</aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-100 bg-white px-3 py-2 lg:hidden">
        <Image src="/brand/logo-admin.svg" alt="ProstutyLab Admin" width={150} height={38} className="h-8 w-auto" />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-lg hover:bg-ink-100"><Menu className="size-6" /></button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink-900/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white shadow-2xl">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-2 top-3 rounded-lg p-1.5 hover:bg-ink-100"><X className="size-5" /></button>
            {body}
          </div>
        </div>
      ) : null}
    </>
  );
}
