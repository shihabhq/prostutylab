import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

const TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/** Email-link landing: verifies token_hash, creates the session, then redirects. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(searchParams.get("next"));

  if (token_hash && type && TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) {
      const dest = type === "recovery" ? "/reset-password" : (next ?? "/dashboard");
      return NextResponse.redirect(new URL(type === "signup" || type === "email" ? `${dest}${dest.includes("?") ? "&" : "?"}welcome=1` : dest, origin));
    }
  }
  return NextResponse.redirect(new URL("/login?error=confirm", origin));
}
