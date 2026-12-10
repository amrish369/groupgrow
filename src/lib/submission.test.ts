import { describe, expect, it } from "vitest";
import {
  createCommunitySlug,
  normalizeLogoUrl,
  normalizeInviteUrl,
  submissionSchema,
} from "./submission";

const validSubmission = {
  name: "Indian Tech",
  platform: "telegram",
  communityType: "group",
  language: "English",
  categorySlug: "",
  inviteUrl: "https://t.me/indiantech",
  description: "A community for technology discussions.",
  email: "",
  company: "",
};

describe("submission validation", () => {
  it("accepts valid listing fields and rejects unrecognized write fields", () => {
    expect(submissionSchema.safeParse(validSubmission).success).toBe(true);
    expect(submissionSchema.safeParse({ ...validSubmission, logoUrl: "" }).success).toBe(true);
    expect(normalizeLogoUrl("telegram", "https://evil.example/avatar.jpg")).toBeNull();
    expect(submissionSchema.safeParse({ ...validSubmission, moderation_status: "approved" }).success).toBe(false);
  });

  it("normalizes equivalent invite links for duplicate detection", () => {
    expect(normalizeInviteUrl("telegram", "https://t.me/indiantech/?source=submit#join"))
      .toEqual({
        inviteUrl: "https://t.me/indiantech/?source=submit#join",
        normalizedInviteKey: "https://t.me/indiantech",
      });
    expect(normalizeInviteUrl("telegram", "https://chat.whatsapp.com/invite")).toBeNull();
  });

  it("creates URL-safe slugs with random uniqueness suffixes", () => {
    const first = createCommunitySlug("India & Technology");
    const second = createCommunitySlug("India & Technology");
    expect(first).toMatch(/^india-technology-[0-9a-f-]{36}$/);
    expect(second).not.toBe(first);
  });
});
