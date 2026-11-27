import "server-only";

/** Tells the public site to refresh cached pages. Never throws: a failed ping must not fail the admin action. */
export async function revalidateClient(input: { tags?: string[]; paths?: string[] }) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  const secret = process.env.REVALIDATE_SECRET;
  if (!base || !secret) return { ok: false as const, reason: "not_configured" };
  try {
    const res = await fetch(`${base}/api/revalidate`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, tags: input.tags ?? [], paths: input.paths ?? [] }),
      signal: AbortSignal.timeout(8000),
    });
    return { ok: res.ok as boolean, reason: res.ok ? undefined : `status_${res.status}` };
  } catch {
    return { ok: false as const, reason: "unreachable" };
  }
}
