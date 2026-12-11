import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => ({
    env: {
      SUBMISSION_LIMITER: {
        limit: vi.fn().mockResolvedValue({ success: true }),
      },
    },
  }),
}));

import { POST } from "./route";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("POST /api/metadata", () => {
  it("returns Telegram's public metadata in the response consumed by the form", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      '<html><head><meta property="og:title" content="Netfilx Films &amp; Tv Series"><meta property="og:description" content="💥 Send your film name...📽 We can find it...🤝"><meta property="og:image" content="https://cdn5.telesco.pe/file/channel.jpg"></head></html>',
      { headers: { "content-type": "text/html" } },
    )));

    const response = await POST(new Request("https://groupgrow.test/api/metadata", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://groupgrow.test",
        "cf-connecting-ip": "192.0.2.1",
      },
      body: JSON.stringify({ inviteUrl: "https://t.me/Film2_TVSeries" }),
    }));

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      platform: "telegram",
      name: "Netfilx Films & Tv Series",
      description: "💥 Send your film name...📽 We can find it...🤝",
      imageUrl: "https://cdn5.telesco.pe/file/channel.jpg",
      source: "public_preview",
      duplicate: false,
    });
    expect(body).not.toHaveProperty("language");
  });
});
