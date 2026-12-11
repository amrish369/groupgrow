import { describe, expect, it, vi } from "vitest";
import {
  detectInvitePlatform,
  extractPublicMetadata,
  fetchPublicCommunityMetadata,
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
      .toBe("https://t.me/public_channel");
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

  it("does not scrape WhatsApp invite pages for metadata", async () => {
    const fetcher = vi.fn();
    await expect(fetchPublicCommunityMetadata(
      "whatsapp",
      "https://chat.whatsapp.com/invite",
      fetcher,
    )).resolves.toMatchObject({ source: "unavailable", validation: "unknown" });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("reports an expired Telegram public link as invalid", async () => {
    const result = await fetchPublicCommunityMetadata(
      "telegram",
      "https://t.me/public_channel",
      vi.fn().mockResolvedValue(new Response(null, { status: 404 })),
    );
    expect(result.validation).toBe("invalid");
    expect(result.source).toBe("unavailable");
  });

  it("fetches Telegram profile metadata first and does not infer an unpublished language", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(
      '<html><head><meta property="og:title" content="Netfilx Films &amp; Tv Series"><meta property="og:description" content="💥 Send your film name...📽 We can find it...🤝"><meta property="og:image" content="https://cdn5.telesco.pe/file/channel.jpg"></head></html>',
      { headers: { "content-type": "text/html" } },
    ));

    const result = await fetchPublicCommunityMetadata(
      "telegram",
      "https://t.me/Film2_TVSeries",
      fetcher,
    );

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][0]).toBe("https://t.me/Film2_TVSeries");
    expect(result).toMatchObject({
      platform: "telegram",
      name: "Netfilx Films & Tv Series",
      description: "💥 Send your film name...📽 We can find it...🤝",
      imageUrl: "https://cdn5.telesco.pe/file/channel.jpg",
      source: "public_preview",
      validation: "valid",
    });
    expect(result).not.toHaveProperty("language");
  });

  it("allows a slow public profile to respond beyond the previous 3.5-second timeout", async () => {
    const fetcher = vi.fn((_url: string | URL | Request, init?: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        const timer = setTimeout(() => resolve(new Response(
          '<meta property="og:title" content="Slow Public Channel"><meta property="og:description" content="Public details returned after several seconds.">',
          { headers: { "content-type": "text/html" } },
        )), 4000);
        init?.signal?.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(init.signal?.reason);
        }, { once: true });
      }),
    );

    const result = await fetchPublicCommunityMetadata(
      "telegram",
      "https://t.me/slow_public_channel",
      fetcher,
    );

    expect(result).toMatchObject({
      name: "Slow Public Channel",
      description: "Public details returned after several seconds.",
      source: "public_preview",
    });
  });

  it("falls back to Telegram's /s/ preview when the public profile has no metadata", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response("<html><body>No preview</body></html>", {
        headers: { "content-type": "text/html" },
      }))
      .mockResolvedValueOnce(new Response(
        '<html><head><meta property="og:title" content="Public Study Group"><meta property="og:description" content="Public discussions for exam preparation."><meta property="og:image" content="https://cdn4.cdn-telegram.org/file/group.jpg"></head></html>',
        { headers: { "content-type": "text/html" } },
      ));

    const result = await fetchPublicCommunityMetadata(
      "telegram",
      "https://t.me/publicstudygroup",
      fetcher,
    );

    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[0][0]).toBe("https://t.me/publicstudygroup");
    expect(fetcher.mock.calls[1][0]).toBe("https://t.me/s/publicstudygroup");
    expect(fetcher.mock.calls[0][1]).toMatchObject({ redirect: "manual" });
    expect(result).toMatchObject({
      name: "Public Study Group",
      description: "Public discussions for exam preparation.",
      imageUrl: "https://cdn4.cdn-telegram.org/file/group.jpg",
      source: "public_preview",
      validation: "valid",
    });
    expect(result).not.toHaveProperty("memberCount");
  });

  it("keeps metadata unavailable when both Telegram endpoints fail", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 502 }));

    const result = await fetchPublicCommunityMetadata(
      "telegram",
      "https://t.me/publicstudygroup",
      fetcher,
    );

    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(result).toMatchObject({
      platform: "telegram",
      validation: "unknown",
      source: "unavailable",
    });
    expect(result).not.toHaveProperty("name");
    expect(result).not.toHaveProperty("description");
    expect(result).not.toHaveProperty("imageUrl");
  });

  it("does not fetch invalid or private Telegram URLs", async () => {
    const fetcher = vi.fn();
    for (const inviteUrl of [
      "http://t.me/publicgroup",
      "https://t.me.evil.example/publicgroup",
      "https://example.com/publicgroup",
      "https://t.me/+privateInvite",
      "https://t.me/joinchat/privateInvite",
    ]) {
      const result = await fetchPublicCommunityMetadata("telegram", inviteUrl, fetcher);
      expect(result.source).toBe("unavailable");
      expect(result).not.toHaveProperty("name");
      expect(result).not.toHaveProperty("description");
      expect(result).not.toHaveProperty("imageUrl");
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("supports stable duplicate invite checks", () => {
    expect(isPotentialDuplicate("https://t.me/group", ["https://t.me/group"])).toBe(true);
    expect(isPotentialDuplicate("https://t.me/new", ["https://t.me/group"])).toBe(false);
  });
});
