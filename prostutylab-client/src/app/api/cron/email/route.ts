import "server-only";
import { timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildEmail } from "@/emails/templates";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BATCH = 20;          // small batches: SMTP providers (e.g. Gmail) have daily limits
const MAX_ATTEMPTS = 5;

function authorized(req: Request) {
  const expected = process.env.CRON_SECRET;
  if (!expected) return false;
  const got = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "") || new URL(req.url).searchParams.get("secret") || "";
  const a = Buffer.from(got), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function run(req: Request) {
  if (!authorized(req)) return NextResponse.json({ ok: false }, { status: 401 });
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return NextResponse.json({ ok: false, error: "smtp_not_configured" }, { status: 503 });
  }
  const sb = createAdminClient();
  const nowIso = new Date().toISOString();
  const { data: due } = await sb.from("email_outbox").select("id").eq("status", "queued").lte("send_after", nowIso).order("send_after").limit(BATCH);
  const ids = (due ?? []).map((d) => d.id);
  if (!ids.length) return NextResponse.json({ ok: true, sent: 0 });

  // claim rows (only those still queued)
  const { data: claimed } = await sb.from("email_outbox").update({ status: "sending" }).in("id", ids).eq("status", "queued").select("*");
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT ?? 587), secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const from = `"${process.env.SMTP_SENDER_NAME ?? "ProstutyLab"}" <${process.env.SMTP_FROM ?? process.env.SMTP_USER}>`;

  let sent = 0, failed = 0;
  for (const row of claimed ?? []) {
    const attempts = row.attempts + 1;
    try {
      const built = buildEmail(row.template, (row.payload ?? {}) as Record<string, unknown>);
      if (!built) throw new Error(`unknown_template:${row.template}`);
      await transport.sendMail({ from, to: row.to_email, subject: built.subject, html: await built.html, text: built.text });
      await sb.from("email_outbox").update({ status: "sent", sent_at: new Date().toISOString(), attempts, last_error: null }).eq("id", row.id);
      sent++;
    } catch (e) {
      failed++;
      const msg = (e instanceof Error ? e.message : String(e)).slice(0, 300);
      const giveUp = attempts >= MAX_ATTEMPTS || msg.startsWith("unknown_template");
      await sb.from("email_outbox").update({
        status: giveUp ? "failed" : "queued", attempts, last_error: msg,
        send_after: new Date(Date.now() + Math.min(2 ** attempts, 120) * 60_000).toISOString(),
      }).eq("id", row.id);
    }
  }
  return NextResponse.json({ ok: true, sent, failed });
}

export const GET = run;
export const POST = run;
