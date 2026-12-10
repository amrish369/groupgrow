import { describe, expect, it } from "vitest";
import {
  getSafeInviteUrl,
  parsePage,
  searchTerm,
  toCommunityCard,
  type CommunityListing,
} from "./community-data";

describe("community data helpers", () => {
  it("normalizes invalid pagination values and caps large values", () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage("0")).toBe(1);
    expect(parsePage("nope")).toBe(1);
    expect(parsePage(["4", "8"])).toBe(4);
    expect(parsePage("999999999")).toBe(10_000);
  });

  it("removes PostgREST filter operators from user search text", () => {
    expect(searchTerm("  design, (games)%_  ")).toBe("design games");
    expect(searchTerm("x".repeat(100))).toHaveLength(80);
  });

  it("only accepts secure platform-specific invite URLs", () => {
    expect(getSafeInviteUrl("telegram", "https://t.me/group")).toBe("https://t.me/group");
    expect(getSafeInviteUrl("whatsapp", "https://chat.whatsapp.com/invite")).toContain("chat.whatsapp.com");
    expect(getSafeInviteUrl("whatsapp", "https://whatsapp.com/channel/abc123")).toContain("/channel/abc123");
    expect(getSafeInviteUrl("whatsapp", "https://whatsapp.com/")).toBeNull();
    expect(getSafeInviteUrl("whatsapp", "https://chat.whatsapp.com/")).toBeNull();
    expect(getSafeInviteUrl("telegram", "https://chat.whatsapp.com/invite")).toBeNull();
    expect(getSafeInviteUrl("whatsapp", "http://chat.whatsapp.com/invite")).toBeNull();
    expect(getSafeInviteUrl("telegram", "javascript:alert(1)")).toBeNull();
    expect(getSafeInviteUrl("telegram", "https://t.me.evil.example/group")).toBeNull();
  });

  it("maps database listing data without exposing invite URLs in cards", () => {
    const row: CommunityListing = {
      id: "community-1",
      name: "  India Tech  ",
      platform: "telegram",
      description: "A technology community",
      language: "English",
      invite_url: "https://t.me/india",
      category: { name: "Technology", slug: "technology" },
    };
    expect(toCommunityCard(row)).toMatchObject({
      id: "community-1",
      name: "  India Tech  ",
      platform: "Telegram",
      category: "Technology",
      initials: "IT",
    });
    expect(toCommunityCard(row)).not.toHaveProperty("invite_url");
  });
});
