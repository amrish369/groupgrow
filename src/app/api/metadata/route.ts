import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  detectInvitePlatform,
  fetchPublicCommunityMetadata,
} from "@/lib/community-metadata";
import { normalizeInviteUrl } from "@/lib/submission";

export const runtime = "nodejs";

type RateLimiter = { limit(input: { key: string }): Promise<{ success: boolean }> };
type Bindings = { SUBMISSION_LIMITER?: RateLimiter };

const bodySchema = z.object({ inviteUrl: z.string().trim().url().max(2048) }).strict();
const cache = new Map<string, { expires: number; data: Awaited<ReturnType<typeof fetchPublicCommunityMetadata>> }>();
const CACHE_TTL = 5 * 60 * 1000;

async function readRequestBody(request: Request): Promise<string> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4096) throw new Error("too_large");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) {
      await reader.cancel();
      throw new Error("too_large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return NextResponse.json({ error: "Send the invite URL as JSON." }, { status: 415 });
  }
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  }
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });

  let limiter: RateLimiter | undefined;
  try {
    limiter = (getCloudflareContext().env as unknown as Bindings).SUBMISSION_LIMITER;
  } catch {
    // Fail closed when deployed without the configured Cloudflare limiter.
  }
  if (!limiter) return NextResponse.json({ error: "Metadata lookup is temporarily unavailable." }, { status: 503 });
  try {
    if (!(await limiter.limit({ key: `metadata:${ip}` })).success) {
      return NextResponse.json({ error: "Too many lookups. Please try again later." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ error: "Metadata lookup is temporarily unavailable." }, { status: 503 });
  }

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(JSON.parse(await readRequestBody(request)));
  } catch (error) {
    if (error instanceof Error && error.message === "too_large") {
      return NextResponse.json({ error: "The request is too large." }, { status: 413 });
    }
    return NextResponse.json({ error: "Enter a valid HTTPS invite URL." }, { status: 400 });
  }

  const platform = detectInvitePlatform(body.inviteUrl);
  if (!platform) return NextResponse.json({ error: "Use a valid Telegram or WhatsApp invite URL." }, { status: 400 });
  const normalized = normalizeInviteUrl(platform, body.inviteUrl);
  if (!normalized) return NextResponse.json({ error: "Use a valid Telegram or WhatsApp invite URL." }, { status: 400 });

  const now = Date.now();
  for (const [key, value] of cache) if (value.expires <= now) cache.delete(key);
  let metadata = cache.get(normalized.normalizedInviteKey)?.data;
  if (!metadata) {
    metadata = await fetchPublicCommunityMetadata(platform, body.inviteUrl);
    cache.set(normalized.normalizedInviteKey, { expires: now + CACHE_TTL, data: metadata });
    if (cache.size > 500) cache.delete(cache.keys().next().value as string);
  }

  let duplicate = false;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    const supabase = createSupabaseClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data, error } = await supabase
      .from("communities")
      .select("id")
      .eq("normalized_invite_key", normalized.normalizedInviteKey)
      .maybeSingle();
    if (error) {
      console.error("Metadata duplicate lookup failed:", error.code);
      return NextResponse.json({ error: "Could not check this invite link right now." }, { status: 503 });
    }
    duplicate = Boolean(data);
  }

  return NextResponse.json(
    { ...metadata, duplicate },
    { headers: { "cache-control": "private, no-store", "x-content-type-options": "nosniff" } },
  );
}
