import { z } from "zod";
import {
  getSafeCommunityImageUrl,
  getSafeInviteUrl,
  type CommunityPlatform,
} from "./community-data";

export const submissionSchema = z.object({
  name: z.string().trim().min(2).max(100),
  platform: z.enum(["telegram", "whatsapp"]),
  communityType: z.enum(["group", "channel"]),
  language: z.string().trim().min(1).max(40),
  categorySlug: z.string().trim().max(80).optional().default(""),
  inviteUrl: z.string().trim().url().max(2048),
  logoUrl: z.union([z.string().trim().url().max(2048), z.literal("")]).optional().default(""),
  description: z.string().trim().min(10).max(3000),
  email: z.union([z.string().trim().email().max(254), z.literal("")]).optional().default(""),
  company: z.string().max(200).optional().default(""),
}).strict();

export type SubmissionInput = z.infer<typeof submissionSchema>;

export function normalizeInviteUrl(platform: CommunityPlatform, rawUrl: string): {
  inviteUrl: string;
  normalizedInviteKey: string;
} | null {
  const inviteUrl = getSafeInviteUrl(platform, rawUrl);
  if (!inviteUrl) return null;
  const normalized = new URL(inviteUrl);
  normalized.search = "";
  normalized.hash = "";
  normalized.pathname = normalized.pathname.replace(/\/+$/, "") || "/";
  return { inviteUrl, normalizedInviteKey: normalized.toString() };
}

export function normalizeLogoUrl(
  platform: CommunityPlatform,
  rawUrl: string,
): string | null {
  return getSafeCommunityImageUrl(platform, rawUrl);
}

export function createCommunitySlug(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64) || "community";
  return `${base}-${crypto.randomUUID()}`;
}
