import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, GraduationCap, ClipboardCheck, ReceiptText, UserRound, Wand2, LogOut } from "lucide-react";
import { bn } from "@/i18n/bn";
import { Container } from "@/components/ui/primitives";
import { getProfile, requireUser } from "@/lib/session";
import { logoutAction } from "@/app/actions/auth";
import { isStaffRole } from "@/shared/constants";

export const metadata = { robots: { index: false, follow: false }, title: bn.dashboard.title };

const NAV = [
  { href: "/dashboard", label: bn.dashboard.title, Icon: LayoutDashboard },
  { href: "/dashboard/batches", label: bn.dashboard.myBatches, Icon: GraduationCap },
  { href: "/dashboard/results", label: bn.dashboard.results, Icon: ClipboardCheck },
  { href: "/practice/custom", label: bn.dashboard.customQuiz, Icon: Wand2 },
  { href: "/dashboard/requests", label: bn.dashboard.requests, Icon: ReceiptText },
  { href: "/dashboard/profile", label: bn.dashboard.profile, Icon: UserRound },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  const profile = await getProfile();
  if (!profile) redirect("/login");
  void user;
  return (
    <Container className="grid gap-6 py-6 lg:grid-cols-[230px_1fr]">
      <aside>
        <nav aria-label="ড্যাশবোর্ড মেনু" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {NAV.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 font-semibold text-ink-900 hover:bg-brand-100">
              <Icon className="size-5 text-brand-700" aria-hidden />{label}
            </Link>
          ))}
          <form action={logoutAction} className="shrink-0">
            <button type="submit" className="flex w-full items-center gap-2 rounded-xl px-3 py-2 font-semibold text-ink-600 hover:bg-ink-100"><LogOut className="size-5" aria-hidden />{bn.common.logout}</button>
          </form>
        </nav>
        {isStaffRole(profile.role) ? <p className="mt-3 hidden rounded-lg bg-amber-50 p-2 text-sm text-ink-600 lg:block">তুমি স্টাফ। অ্যাডমিন প্যানেল আলাদা ঠিকানায়।</p> : null}
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
