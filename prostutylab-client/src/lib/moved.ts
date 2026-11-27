import { notFound, permanentRedirect } from "next/navigation";
import { getRedirectFor } from "@/lib/data";

/** If a slug changed, 308-redirect to the new path; otherwise 404. */
export async function notFoundOrMoved(path: string): Promise<never> {
  const to = await getRedirectFor(path);
  if (to && to !== path) permanentRedirect(to);
  notFound();
}
