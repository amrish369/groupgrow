import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  classifyGrowthAttribution,
  isUuid,
  type GrowthEventType,
} from "@/lib/growth-analytics";

export const runtime = "nodejs";

type RateLimiter = { limit(input: { key: string }): Promise<{ success: boolean }> };
type Bindings = { GROWTH_LIMITER?: RateLimiter };

const eventTypes: GrowthEventType[] = [
  "page_view",
  "join_click",
  "share_click",
  "referral_visit",
  "submission_start",
  "submission_complete",
];
const eventSchema = z.object({
  event: z.enum(eventTypes as [GrowthEventType, ...GrowthEventType[]]),
  visitorId: z.string().uuid(),
  path: z.string().trim().min(1).max(300),
  referrer: z.string().max(2048).optional().default(""),
  communityId: z.string().uuid().optional(),
  referralCommunityId: z.string().uuid().optional(),
}).strict();

async function readBody(request: Request): Promise<string> {
  if (Number(request.headers.get("content-length") ?? 0) > 4096) throw new Error("too_large");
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
    return NextResponse.json({ error: "Expected a JSON event." }, { status: 415 });
  }
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  }
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });

  let limiter: RateLimiter | undefined;
  try {
    limiter = (getCloudflareContext().env as unknown as Bindings).GROWTH_LIMITER;
  } catch {
    // Analytics is disabled when the Worker limiter is unavailable.
  }
  if (!limiter) return NextResponse.json({ error: "Analytics is unavailable." }, { status: 503 });
  try {
    if (!(await limiter.limit({ key: `growth:${ip}` })).success) {
      return NextResponse.json({ error: "Event rate limit exceeded." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ error: "Analytics is unavailable." }, { status: 503 });
  }

  let input: z.infer<typeof eventSchema>;
  try {
    input = eventSchema.parse(JSON.parse(await readBody(request)));
  } catch (error) {
    if (error instanceof Error && error.message === "too_large") {
      return NextResponse.json({ error: "Event payload is too large." }, { status: 413 });
    }
    return NextResponse.json({ error: "Invalid growth event." }, { status: 400 });
  }
  if (!input.path.startsWith("/") || input.path.startsWith("//") || input.path.includes("\\")) {
    return NextResponse.json({ error: "Invalid event path." }, { status: 400 });
  }
  const path = input.path.split("?")[0].slice(0, 300);
  const communityId = isUuid(input.communityId) ? input.communityId : null;
  const referralCommunityId = isUuid(input.referralCommunityId) ? input.referralCommunityId : null;
  if (["join_click", "share_click", "referral_visit"].includes(input.event) && !communityId) {
    return NextResponse.json({ error: "A community is required for this event." }, { status: 400 });
  }
  if (input.event === "referral_visit" && !referralCommunityId) {
    return NextResponse.json({ error: "A valid referral is required." }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Analytics is not configured." }, { status: 503 });
  }
  const supabase = createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  if (communityId) {
    const { data, error } = await supabase.from("communities").select("id")
      .eq("id", communityId).eq("moderation_status", "approved").eq("is_active", true).maybeSingle();
    if (error || !data) return NextResponse.json({ error: "Community not found." }, { status: 404 });
  }
  if (referralCommunityId) {
    const { data, error } = await supabase.from("communities").select("id")
      .eq("id", referralCommunityId).eq("moderation_status", "approved").eq("is_active", true).maybeSingle();
    if (error || !data) return NextResponse.json({ error: "Referral is unavailable." }, { status: 404 });
  }

  const attribution = classifyGrowthAttribution(
    input.referrer,
    new URL(request.url).hostname,
    input.event === "referral_visit" || Boolean(referralCommunityId),
  );
  const visitorHash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input.visitorId),
  ).then((hash) => Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join(""));
  const { error } = await supabase.from("growth_events").insert({
    event_type: input.event,
    visitor_hash: visitorHash,
    event_day: new Date().toISOString().slice(0, 10),
    path,
    acquisition_source: attribution.source,
    referrer_host: attribution.referrerHost,
    community_id: communityId,
    referral_community_id: referralCommunityId,
  });
  if (error) {
    if (error.code === "23505") return new NextResponse(null, { status: 204 });
    console.error("Growth event insert failed:", error.code);
    return NextResponse.json({ error: "Event could not be recorded." }, { status: 503 });
  }
  return new NextResponse(null, { status: 204, headers: { "cache-control": "no-store" } });
}
