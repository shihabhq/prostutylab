"use server";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { assertStaff } from "@/lib/auth";

export type UploadResult = { ok: true; url: string; path: string } | { ok: false; message: string };
const BUCKETS = { "question-media": { max: 1600, pub: true }, "public-assets": { max: 2400, pub: true }, "solution-media": { max: 1800, pub: false } } as const;
export type MediaBucket = keyof typeof BUCKETS;

/** Converts an uploaded image to WebP (bounded size) and stores it with a random path. */
export async function uploadMediaAction(fd: FormData): Promise<UploadResult> {
  try {
    const { supabase } = await assertStaff("moderator");
    const bucket = String(fd.get("bucket") ?? "question-media") as MediaBucket;
    const cfg = BUCKETS[bucket];
    const file = fd.get("file");
    if (!cfg || !(file instanceof File)) return { ok: false, message: "No file." };
    if (!file.type.startsWith("image/")) return { ok: false, message: "Only images are allowed." };
    if (file.size > 10 * 1024 * 1024) return { ok: false, message: "Image is larger than 10 MB." };
    const maxW = Number(fd.get("maxWidth")) || cfg.max;
    const input = Buffer.from(await file.arrayBuffer());
    const out = await sharp(input, { failOn: "none" }).rotate().resize({ width: Math.min(maxW, cfg.max), withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    const folder = String(fd.get("folder") ?? "").replace(/[^a-z0-9-]/gi, "").slice(0, 40);
    const path = `${folder ? folder + "/" : ""}${randomUUID()}.webp`;
    const { error } = await supabase.storage.from(bucket).upload(path, out, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
    if (error) return { ok: false, message: "Upload failed." };
    const url = cfg.pub ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : "";
    return { ok: true, url, path };
  } catch {
    return { ok: false, message: "Upload failed." };
  }
}

/** Short-lived preview URL for a private solution image (staff only). */
export async function signSolutionPreview(path: string): Promise<string | null> {
  try {
    const { supabase } = await assertStaff("moderator");
    const { data } = await supabase.storage.from("solution-media").createSignedUrl(path, 3600);
    return data?.signedUrl ?? null;
  } catch { return null; }
}
