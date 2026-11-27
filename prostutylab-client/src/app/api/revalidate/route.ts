import { revalidatePath, revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

const body = z.object({
  secret: z.string().min(8),
  tags: z.array(z.string().max(256)).max(50).default([]),
  paths: z.array(z.string().startsWith("/").max(300)).max(50).default([]),
});

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Called by the admin app after it changes public content. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  const expected = process.env.REVALIDATE_SECRET;
  if (!parsed.success || !expected || !safeEqual(parsed.data.secret, expected)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  parsed.data.tags.forEach((t) => revalidateTag(t, "max"));
  parsed.data.paths.forEach((p) => revalidatePath(p));
  return NextResponse.json({ ok: true, tags: parsed.data.tags.length, paths: parsed.data.paths.length });
}
