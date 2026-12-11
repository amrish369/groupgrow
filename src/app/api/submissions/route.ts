import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createCommunitySlug,
  normalizeLogoUrl,
  normalizeInviteUrl,
  submissionSchema,
} from "@/lib/submission";

export const runtime = "nodejs";

type SubmissionRateLimiter = {
  limit(input: { key: string }): Promise<{ success: boolean }>;
};

type SubmissionBindings = {
  SUBMISSION_LIMITER?: SubmissionRateLimiter;
};

const MAX_BODY_BYTES = 12 * 1024;

async function readJsonBody(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) throw new Error("body_too_large");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty_body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("body_too_large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
}

function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return jsonError(415, "Send the form as JSON.");
  }
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return jsonError(403, "Request origin could not be verified.");
  }

  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return jsonError(403, "Request could not be verified.");

  let rateLimiter: SubmissionRateLimiter | undefined;
  try {
    rateLimiter = (getCloudflareContext().env as unknown as SubmissionBindings).SUBMISSION_LIMITER;
  } catch {
    // Fail closed: public writes must never be enabled without the Worker limiter.
  }
  if (!rateLimiter) return jsonError(503, "Submissions are not available right now.");
  try {
    const { success } = await rateLimiter.limit({ key: `submission:${ip}` });
    if (!success) return jsonError(429, "Too many submissions. Please try again later.");
  } catch {
    return jsonError(503, "Submissions are not available right now.");
  }

  let input: z.infer<typeof submissionSchema>;
  try {
    input = submissionSchema.parse(await readJsonBody(request));
  } catch (error) {
    if (error instanceof z.ZodError) return jsonError(400, "Please check the submitted fields.");
    if (error instanceof SyntaxError) return jsonError(400, "The submitted data is not valid JSON.");
    if (error instanceof Error && error.message === "body_too_large") {
      return jsonError(413, "The submitted form is too large.");
    }
    return jsonError(400, "The submitted form is incomplete.");
  }

  if (input.company) return jsonError(400, "Please check the submitted fields.");

  const invite = normalizeInviteUrl(input.platform, input.inviteUrl);
  if (!invite) return jsonError(400, "Use a valid HTTPS invite link for the selected platform.");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return jsonError(503, "Submissions are not available right now.");

  const supabase = createSupabaseClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  let categoryId: string | null = null;
  if (input.categorySlug) {
    const { data: category, error } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", input.categorySlug)
      .eq("is_active", true)
      .maybeSingle();
    if (error) {
      console.error("Submission category lookup failed:", error.code);
      return jsonError(503, "Submissions are not available right now.");
    }
    if (!category) return jsonError(400, "Choose an available category.");
    categoryId = category.id;
  }

  const { data: community, error: communityError } = await supabase
    .from("communities")
    .insert({
      category_id: categoryId,
      platform: input.platform,
      community_type: input.communityType,
      name: input.name,
      slug: createCommunitySlug(input.name),
      description: input.description,
      invite_url: invite.inviteUrl,
      logo_path: normalizeLogoUrl(input.platform, input.logoUrl) ?? null,
      normalized_invite_key: invite.normalizedInviteKey,
      language: input.language,
      moderation_status: "pending",
      verification_status: "unverified",
      is_active: true,
    })
    .select("id")
    .single();

  if (communityError || !community) {
    if (communityError?.code === "23505") {
      return jsonError(409, "This invite link has already been submitted.");
    }
    console.error("Community submission insert failed:", communityError?.code ?? "missing_row");
    return jsonError(503, "Your submission could not be saved. Please try again later.");
  }

  const { error: submissionError } = await supabase.from("submissions").insert({
    community_id: community.id,
    submitted_email: input.email || null,
    status: "pending",
  });

  if (submissionError) {
    const { error: rollbackError } = await supabase
      .from("communities")
      .delete()
      .eq("id", community.id)
      .eq("moderation_status", "pending");
    if (rollbackError) {
      console.error("Failed to roll back incomplete community submission:", rollbackError.code);
    }
    console.error("Submission record insert failed:", submissionError.code);
    return jsonError(503, "Your submission could not be saved. Please try again later.");
  }

  return NextResponse.json(
    { message: "Your community was submitted for review." },
    { status: 202 },
  );
}
