// GENERATED FROM /shared. DO NOT EDIT HERE.
// UI-hint mirrors of the SQL access functions. The database is the source of truth.
export interface SubscriptionLike { status: string; starts_at: string; ends_at: string }
export interface EnrollmentLike { batch_id: string; status: string; starts_at: string; expires_at: string | null }

export function hasActiveSubscription(subs: SubscriptionLike[], now: number = Date.now()): boolean {
  return subs.some((s) => s.status === "active" && new Date(s.starts_at).getTime() <= now && new Date(s.ends_at).getTime() >= now);
}

export function hasBatchAccess(
  batchId: string, subs: SubscriptionLike[], enrollments: EnrollmentLike[], now: number = Date.now(),
): boolean {
  if (hasActiveSubscription(subs, now)) return true;
  return enrollments.some(
    (e) => e.batch_id === batchId && e.status === "active" && new Date(e.starts_at).getTime() <= now &&
      (e.expires_at === null || new Date(e.expires_at).getTime() > now),
  );
}

export interface PracticeSetLike { id: string; status: string; access: "free" | "batch" | "subscription"; batch_id: string | null }
export function canTakePracticeSet(
  set: PracticeSetLike, loggedIn: boolean, subs: SubscriptionLike[], enrollments: EnrollmentLike[], now: number = Date.now(),
): boolean {
  if (!loggedIn || set.status !== "published") return false;
  if (set.access === "free") return true;
  if (set.batch_id && hasBatchAccess(set.batch_id, subs, enrollments, now)) return true;
  return set.access === "subscription" && hasActiveSubscription(subs, now);
}

export function activeSubscriptionEnd(subs: SubscriptionLike[], now: number = Date.now()): string | null {
  const ends = subs.filter((s) => s.status === "active" && new Date(s.ends_at).getTime() >= now).map((s) => s.ends_at).sort();
  return ends.length ? ends[ends.length - 1] : null;
}
