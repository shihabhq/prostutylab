import { requireStaff, allows } from "@/lib/auth";
import { AdminNav, type NavItem } from "@/components/layout/nav";

const ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: "dash" },
  { href: "/requests", label: "Purchase requests", icon: "req", min: "admin" },
  { href: "/users", label: "Users", icon: "users", min: "admin" },
  { href: "/batches", label: "Batches", icon: "batches", min: "admin" },
  { href: "/exams", label: "Exams", icon: "exams", min: "admin" },
  { href: "/questions", label: "Question bank", icon: "questions" },
  { href: "/taxonomy", label: "Taxonomy", icon: "taxonomy" },
  { href: "/practice-sets", label: "Practice sets", icon: "practice" },
  { href: "/plans", label: "Plans & pricing", icon: "plans", min: "admin" },
  { href: "/leaderboards", label: "Leaderboards", icon: "board", min: "admin" },
  { href: "/content", label: "Content", icon: "content" },
  { href: "/waitlist", label: "Waitlist", icon: "waitlist", min: "admin" },
  { href: "/outbox", label: "Email outbox", icon: "outbox", min: "admin" },
  { href: "/settings", label: "Settings", icon: "settings", min: "admin" },
  { href: "/admins", label: "Admins", icon: "admins", min: "super_admin" },
  { href: "/audit", label: "Audit log", icon: "audit", min: "admin" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { staff } = await requireStaff();
  const items = ITEMS.filter((i) => !i.min || allows(staff.role, i.min));
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <AdminNav items={items} name={staff.name} role={staff.role} />
      <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}
