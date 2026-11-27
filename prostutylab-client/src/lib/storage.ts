import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Signs private solution images. Callers must have already established that the viewer may see
 * the solution (public sample question, or an RPC such as get_attempt_result returned it).
 */
export async function signSolutionImages(paths: string[] | null | undefined, expiresIn = 7200): Promise<string[]> {
  const list = (paths ?? []).filter(Boolean);
  if (!list.length) return [];
  const sb = createAdminClient();
  const { data } = await sb.storage.from("solution-media").createSignedUrls(list, expiresIn);
  return (data ?? []).map((d) => d.signedUrl).filter((u): u is string => !!u);
}
