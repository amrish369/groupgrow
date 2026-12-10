import { describe, expect, it } from "vitest";
import {
  detectInvitePlatform,
  extractPublicMetadata,
  getPreviewRequestUrl,
  isPotentialDuplicate,
} from "./community-metadata";

describe("public community metadata helpers", () => {
  it("detects only valid supported invite domains", () => {
    expect(detectInvitePlatform("https://t.me/india")).toBe("telegram");
    expect(detectInvitePlatform("https://chat.whatsapp.com/invite")).toBe("whatsapp");
    expect(detectInvitePlatform("https://whatsapp.com/channel/abc123")).toBe("whatsapp");
    expect(detectInvitePlatform("http://t.me/india")).toBeNull();
    expect(detectInvitePlatform("https://t.me.evil.example/india")).toBeNull();
    expect(detectInvitePlatform("https://example.com/")).toBeNull();
  });

  it("uses only fixed HTTPS platform hosts for preview requests", () => {
    expect(getPreviewRequestUrl("telegram", "https://t.me/public_channel"))
      .toBe("https://t.me/s/public_channel");
    expect(getPreviewRequestUrl("telegram", "https://t.me/+privateInvite")).toBeNull();
    expect(getPreviewRequestUrl("whatsapp", "https://chat.whatsapp.com/invite"))
      .toBe("https://chat.whatsapp.com/invite");
    expect(getPreviewRequestUrl("telegram", "https://example.com/")).toBeNull();
  });

  it("extracts public metadata without inventing missing values", () => {
    expect(extractPublicMetadata(
      '<meta property="og:title" content="India &amp; Tech"><meta name="description" content="A public technology group in India."><meta property="og:image" content="https://cdn4.cdn-telegram.org/file/logo.jpg">',
      "telegram",
    )).toEqual({
      name: "India & Tech",
      description: "A public technology group in India.",
      imageUrl: "https://cdn4.cdn-telegram.org/file/logo.jpg",
    });
    expect(extractPublicMetadata(
      '<div class="tgme_page_photo_image" style="background-image:url(\'https://cdn4.cdn-telegram.org/file/avatar.jpg\')"></div>',
      "telegram",
    ).imageUrl).toBe("https://cdn4.cdn-telegram.org/file/avatar.jpg");
    expect(extractPublicMetadata(
      '<meta property="og:image" content="https://tracker.example/pixel.png">',
      "telegram",
    ).imageUrl).toBeUndefined();
    expect(extractPublicMetadata("<html><title>Join Telegram</title></html>", "whatsapp"))
      .toEqual({});
  });

  it("supports stable duplicate invite checks", () => {
    expect(isPotentialDuplicate("https://t.me/group", ["https://t.me/group"])).toBe(true);
    expect(isPotentialDuplicate("https://t.me/new", ["https://t.me/group"])).toBe(false);
  });
});
