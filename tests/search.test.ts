import { describe, expect, it, vi, beforeEach } from "vitest";
import { buildExploreHref, parseExploreParams, toIlikePattern } from "@/lib/search-params";
import { filterSample, safeInviteUrl } from "@/lib/communities";

describe("parseExploreParams", () => {
  it("trims and collapses the query and caps length", () => {
    expect(parseExploreParams({ q: "  tech   india  " }).q).toBe("tech india");
    expect(parseExploreParams({ q: "x".repeat(200) }).q).toHaveLength(80);
  });
  it("accepts only known categories and platforms", () => {
    expect(parseExploreParams({ category: "gaming", platform: "WhatsApp" })).toEqual({ q: "", category: "gaming", platform: "whatsapp" });
    expect(parseExploreParams({ category: "nope", platform: "signal" })).toEqual({ q: "", category: undefined, platform: undefined });
  });
  it("uses the first value of repeated params", () => {
    expect(parseExploreParams({ q: ["a", "b"] }).q).toBe("a");
  });
});

describe("toIlikePattern", () => {
  it("wraps the term in wildcards", () => expect(toIlikePattern("study")).toBe("%study%"));
  it("strips PostgREST filter syntax", () => expect(toIlikePattern("a,b),name.eq.(x")).toBe("%a b name.eq. x%"));
  it("escapes LIKE wildcards", () => expect(toIlikePattern("100%_")).toBe("%100\\%\\_%"));
  it("returns empty for blank terms", () => expect(toIlikePattern(" ,() ")).toBe(""));
});

describe("buildExploreHref", () => {
  it("omits empty params", () => expect(buildExploreHref({})).toBe("/explore"));
  it("encodes params", () => expect(buildExploreHref({ q: "jobs & more", category: "jobs-careers", platform: "telegram" })).toBe("/explore?q=jobs+%26+more&category=jobs-careers&platform=telegram"));
});

describe("safeInviteUrl", () => {
  it("allows Telegram and WhatsApp https links", () => {
    expect(safeInviteUrl("https://t.me/example")).toBe("https://t.me/example");
    expect(safeInviteUrl("https://chat.whatsapp.com/AbC")).toBe("https://chat.whatsapp.com/AbC");
  });
  it("rejects other hosts, http and javascript urls", () => {
    expect(safeInviteUrl("https://evil.com/t.me")).toBeNull();
    expect(safeInviteUrl("http://t.me/x")).toBeNull();
    expect(safeInviteUrl("javascript:alert(1)")).toBeNull();
    expect(safeInviteUrl("not a url")).toBeNull();
  });
});

describe("filterSample", () => {
  it("filters by text, category and platform", () => {
    expect(filterSample({ q: "study" }).map((c) => c.name)).toEqual(["IGNOU Study Circle"]);
    expect(filterSample({ q: "", category: "gaming" }).map((c) => c.name)).toEqual(["Gaming Adda"]);
    expect(filterSample({ q: "", platform: "telegram" }).every((c) => c.platform === "telegram")).toBe(true);
    expect(filterSample({ q: "zzz" })).toEqual([]);
  });
});

describe("searchCommunities with Supabase", () => {
  beforeEach(() => vi.resetModules());

  function mockClient(result: { data: unknown; error: unknown }) {
    const calls: [string, unknown[]][] = [];
    const builder: Record<string, unknown> = {};
    for (const m of ["from", "select", "eq", "or", "order"]) builder[m] = (...a: unknown[]) => { calls.push([m, a]); return builder; };
    builder.limit = (...a: unknown[]) => { calls.push(["limit", a]); return Promise.resolve(result); };
    return { client: builder, calls };
  }

  it("queries approved active rows with escaped search and inner category join", async () => {
    const { client, calls } = mockClient({ data: [{ id: "1", name: "Tech", slug: "tech", platform: "telegram", community_type: "group", language: "Hindi", description: "desc text", invite_url: "https://t.me/tech", verification_status: "verified", categories: { name: "Technology", slug: "technology" } }], error: null });
    vi.doMock("@/lib/supabase/public-client", () => ({ getPublicSupabase: () => client }));
    const { searchCommunities } = await import("@/lib/communities");
    const res = await searchCommunities({ q: "ai, ml", category: "technology", platform: "telegram" });
    expect(res.source).toBe("database");
    expect(res.items[0]).toMatchObject({ name: "Tech", category: "Technology", verified: true, inviteUrl: "https://t.me/tech" });
    expect(calls).toContainEqual(["eq", ["moderation_status", "approved"]]);
    expect(calls).toContainEqual(["eq", ["is_active", true]]);
    expect(calls).toContainEqual(["eq", ["platform", "telegram"]]);
    expect(calls).toContainEqual(["eq", ["categories.slug", "technology"]]);
    expect(calls).toContainEqual(["or", ["name.ilike.%ai ml%,description.ilike.%ai ml%"]]);
    expect(String(calls.find((c) => c[0] === "select")![1][0])).toContain("categories!inner");
  });

  it("returns a friendly error instead of throwing", async () => {
    const { client } = mockClient({ data: null, error: { message: "boom" } });
    vi.doMock("@/lib/supabase/public-client", () => ({ getPublicSupabase: () => client }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { searchCommunities } = await import("@/lib/communities");
    const res = await searchCommunities({ q: "" });
    expect(res.items).toEqual([]);
    expect(res.error).toMatch(/could not be loaded/);
  });

  it("falls back to sample data when Supabase is not configured", async () => {
    vi.doMock("@/lib/supabase/public-client", () => ({ getPublicSupabase: () => null }));
    const { searchCommunities } = await import("@/lib/communities");
    const res = await searchCommunities({ q: "" }, 3);
    expect(res.source).toBe("sample");
    expect(res.items).toHaveLength(3);
  });
});
