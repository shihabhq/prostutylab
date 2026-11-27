"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { buttonStyles } from "@/components/ui/button";
import { bn } from "@/i18n/bn";

/** Small client island: the rest of the header (and every public page) stays static. */
export function AuthNav() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    const sb = createClient();
    sb.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (signedIn) {
    return <Link href="/dashboard" className={buttonStyles({ size: "sm" })}>{bn.common.dashboard}</Link>;
  }
  return (
    <div className="flex items-center gap-1.5" aria-busy={signedIn === null}>
      <Link href="/login" className={buttonStyles({ variant: "ghost", size: "sm" }) + " hidden sm:inline-flex"}>{bn.common.login}</Link>
      <Link href="/register" className={buttonStyles({ size: "sm" })}>{bn.common.register}</Link>
    </div>
  );
}
