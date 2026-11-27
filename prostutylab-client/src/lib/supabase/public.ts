import { createClient as createSupabase } from "@supabase/supabase-js";
import type { Database } from "@/shared/database.types";

/** Anonymous, cookie-free client for public cached data (keeps pages statically renderable). */
export function createPublicClient() {
  return createSupabase<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      // Never let Next's fetch cache hold stale rows; caching is explicit (unstable_cache + tags).
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    },
  );
}
