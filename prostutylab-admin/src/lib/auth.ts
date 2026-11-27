import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/shared/constants";

export interface StaffUser { id: string; email: string; role: Role; name: string }

export const getStaff = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { supabase, staff: null as StaffUser | null };
  const { data: p } = await supabase.from("profiles").select("role,full_name,display_name").eq("id", data.user.id).maybeSingle();
  const role = p?.role as Role | undefined;
  const isStaff = role === "moderator" || role === "admin" || role === "super_admin";
  return {
    supabase,
    staff: isStaff ? ({ id: data.user.id, email: data.user.email ?? "", role: role!, name: p?.display_name || p?.full_name || data.user.email || "" } as StaffUser) : null,
  };
});

/** Pages: redirect when not allowed. */
export async function requireStaff(min: "moderator" | "admin" | "super_admin" = "moderator") {
  const { supabase, staff } = await getStaff();
  if (!staff) redirect("/denied");
  if (!allows(staff.role, min)) redirect("/?forbidden=1");
  return { supabase, staff };
}

const RANK: Record<Role, number> = { student: 0, moderator: 1, admin: 2, super_admin: 3 };
export const allows = (role: Role, min: "moderator" | "admin" | "super_admin") => RANK[role] >= RANK[min];

/** Server actions: throw a typed error instead of redirecting. */
export async function assertStaff(min: "moderator" | "admin" | "super_admin" = "moderator") {
  const { supabase, staff } = await getStaff();
  if (!staff || !allows(staff.role, min)) throw new Error("forbidden");
  return { supabase, staff };
}
