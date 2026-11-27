import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/database.types";

/**
 * Secret-key client. ONLY for trusted server jobs that RLS cannot express:
 * the email outbox processor and signing private storage URLs after an RPC has authorised access.
 * Never use it to work around a policy error.
 */
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
