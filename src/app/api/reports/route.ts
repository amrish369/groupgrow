import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

type RateLimiter = { limit(input: { key: string }): Promise<{ success: boolean }> };
type Bindings = { SUBMISSION_LIMITER?: RateLimiter };

const reportSchema = z.object({
  communityId: z.string().uuid(),
  details: z.string().trim().max(1000).optional().default(""),
}).strict();

async function readBody(request: Request): Promise<string> {
  if (Number(request.headers.get("content-length") ?? 0) > 2048) throw new Error("too_large");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 2048) {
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
    return NextResponse.json({ error: "Send the report as JSON." }, { status: 415 });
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
    // Fail closed when the Worker rate-limit binding is unavailable.
  }
  if (!limiter) return NextResponse.json({ error: "Reports are temporarily unavailable." }, { status: 503 });
  try {
    if (!(await limiter.limit({ key: `report:${ip}` })).success) {
      return NextResponse.json({ error: "Too many reports. Please try again later." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ error: "Reports are temporarily unavailable." }, { status: 503 });
  }

  let input: z.infer<typeof reportSchema>;
  try {
    input = reportSchema.parse(JSON.parse(await readBody(request)));
  } catch (error) {
    if (error instanceof Error && error.message === "too_large") {
      return NextResponse.json({ error: "The report is too large." }, { status: 413 });
    }
    return NextResponse.json({ error: "Check the report details and try again." }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Reports are temporarily unavailable." }, { status: 503 });
  const supabase = createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: listing, error: lookupError } = await supabase
    .from("communities")
    .select("id")
    .eq("id", input.communityId)
    .eq("moderation_status", "approved")
    .eq("is_active", true)
    .maybeSingle();
  if (lookupError) {
    console.error("Report listing lookup failed:", lookupError.code);
    return NextResponse.json({ error: "Could not submit this report right now." }, { status: 503 });
  }
  if (!listing) return NextResponse.json({ error: "This listing is not available." }, { status: 404 });

  const { error } = await supabase.from("reports").insert({
    community_id: listing.id,
    reason: "broken_link",
    details: input.details || null,
  });
  if (error) {
    console.error("Broken link report insert failed:", error.code);
    return NextResponse.json({ error: "Could not submit this report right now." }, { status: 503 });
  }
  return NextResponse.json({ message: "Thanks. The broken-link report was sent for review." }, { status: 202 });
}
