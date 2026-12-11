export type GrowthEventType =
  | "page_view"
  | "join_click"
  | "share_click"
  | "referral_visit"
  | "submission_start"
  | "submission_complete";

export type GrowthAttribution = {
  source: "organic" | "referral" | "internal" | "direct" | "other";
  referrerHost: string | null;
};

const SEARCH_ENGINES = new Set([
  "google.com",
  "www.google.com",
  "google.co.in",
  "www.google.co.in",
  "google.co.uk",
  "www.google.co.uk",
  "bing.com",
  "www.bing.com",
  "bing.co.in",
  "search.yahoo.com",
  "duckduckgo.com",
  "www.ecosia.org",
]);

export function classifyGrowthAttribution(
  referrer: string,
  appHost: string,
  hasReferralCode: boolean,
): GrowthAttribution {
  if (hasReferralCode) return { source: "referral", referrerHost: null };
  if (!referrer) return { source: "direct", referrerHost: null };
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host === appHost.toLowerCase()) return { source: "internal", referrerHost: host };
    if (SEARCH_ENGINES.has(host) || host.endsWith(".google.com") || host.endsWith(".bing.com")) {
      return { source: "organic", referrerHost: host };
    }
    return { source: "other", referrerHost: host.slice(0, 253) };
  } catch {
    return { source: "other", referrerHost: null };
  }
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
