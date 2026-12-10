import type { SupabaseClient } from "@supabase/supabase-js";

export type CommunityPlatform = "telegram" | "whatsapp";

export type CommunityListing = {
  id: string;
  name: string;
  platform: CommunityPlatform;
  description: string;
  language: string;
  invite_url?: string;
  logo_path?: string | null;
  community_type?: "group" | "channel";
  verification_status?: "unverified" | "verified";
  member_count?: number | null;
  category: { name: string; slug: string } | { name: string; slug: string }[] | null;
  created_at?: string;
};

export type PublicCategory = {
  name: string;
  slug: string;
};

export type TrendingCommunity = {
  item: CommunityCardData;
  joinClicks: number;
};

export type CommunityCardData = {
  id: string;
  name: string;
  platform: "Telegram" | "WhatsApp";
  communityType: "Group" | "Channel";
  verified: boolean;
  category: string;
  language: string;
  description: string;
  membersLabel: string;
  initials: string;
  logoUrl: string | null;
  accent: string;
};

export function toCommunityCard(row: CommunityListing): CommunityCardData {
  const category = Array.isArray(row.category) ? row.category[0] : row.category;
  const parts = row.name.trim().split(/\s+/).filter(Boolean);
  const initials = (parts.length > 1 ? parts.slice(0, 2) : [parts[0] ?? "G"])
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return {
    id: row.id,
    name: row.name,
    platform: row.platform === "telegram" ? "Telegram" : "WhatsApp",
    communityType: row.community_type === "channel" ? "Channel" : "Group",
    verified: row.verification_status === "verified",
    category: category?.name ?? "Community",
    language: row.language,
    description: row.description,
    membersLabel: Number.isSafeInteger(row.member_count) && Number(row.member_count) >= 0
      ? `${new Intl.NumberFormat("en-IN").format(Number(row.member_count))} members`
      : "Member count unavailable",
    initials: initials || "GG",
    logoUrl: getSafeCommunityImageUrl(row.platform, row.logo_path),
    accent: "violet",
  };
}

export function getSafeCommunityImageUrl(
  platform: CommunityPlatform,
  rawUrl?: string | null,
): string | null {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    const isTelegramImage =
      platform === "telegram" &&
      (host === "cdn-telegram.org" ||
        /^cdn\d+\.cdn-telegram\.org$/.test(host) ||
        /^cdn\d+\.telesco\.pe$/.test(host) ||
        (host === "t.me" && url.pathname.startsWith("/i/userpic/")));
    const isWhatsAppImage =
      platform === "whatsapp" &&
      (host.endsWith(".whatsapp.net") ||
        host === "whatsapp.net" ||
        host.endsWith(".whatsapp.com") ||
        host === "whatsapp.com");
    const isPublicSupabaseStorage =
      host.endsWith(".supabase.co") &&
      url.pathname.startsWith("/storage/v1/object/public/");
    return isTelegramImage || isWhatsAppImage || isPublicSupabaseStorage
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? Math.min(parsed, 10_000) : 1;
}

export function searchTerm(value: string): string {
  // PostgREST .or() expressions use punctuation as query syntax. Discard those
  // operators before constructing a filter; allow Unicode letters for Indian languages.
  return value
    .trim()
    .slice(0, 80)
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getSafeInviteUrl(
  platform: CommunityPlatform,
  rawUrl: string,
): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    const telegramHost = host === "t.me" || host === "telegram.me";
    const whatsappGroupHost = host === "chat.whatsapp.com";
    const whatsappChannelHost = host === "whatsapp.com" || host === "www.whatsapp.com";
    const hasPath = url.pathname.split("/").filter(Boolean).length > 0;
    const isWhatsappGroupInvite =
      whatsappGroupHost && /^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    const isWhatsappChannelInvite =
      whatsappChannelHost && /^\/channel\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    const allowed = platform === "telegram"
      ? telegramHost && hasPath
      : isWhatsappGroupInvite || isWhatsappChannelInvite;
    return allowed ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function getHomepageCommunities(
  supabase: SupabaseClient,
): Promise<{ data: CommunityCardData[]; error: boolean }> {
  const { data, error } = await supabase
    .from("communities")
    .select("id, name, platform, logo_path, community_type, verification_status, description, language, category:categories!communities_category_id_fkey(name,slug)")
    .eq("moderation_status", "approved")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(3);

  if (error) {
    console.error("Failed to load homepage communities:", error.message);
    return { data: [], error: true };
  }
  return { data: ((data ?? []) as unknown as CommunityListing[]).map(toCommunityCard), error: false };
}

export async function getTrendingCommunities(
  supabase: SupabaseClient,
): Promise<TrendingCommunity[]> {
  const { data: ranked, error: rankError } = await supabase.rpc("get_trending_communities", {
    p_since: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    p_limit: 6,
  });
  if (rankError || !ranked?.length) {
    if (rankError) console.error("Failed to load recent join activity:", rankError.message);
    return [];
  }
  const ranks = ranked as { community_id: string; join_clicks: number }[];
  const { data, error } = await supabase
    .from("communities")
    .select("id, name, platform, logo_path, community_type, verification_status, description, language, category:categories!communities_category_id_fkey(name,slug)")
    .in("id", ranks.map(({ community_id }) => community_id))
    .eq("moderation_status", "approved")
    .eq("is_active", true);
  if (error) {
    console.error("Failed to load communities with recent joins:", error.message);
    return [];
  }
  const items = new Map(
    ((data ?? []) as unknown as CommunityListing[]).map((row) => [row.id, toCommunityCard(row)]),
  );
  return ranks.flatMap(({ community_id, join_clicks }) => {
    const item = items.get(community_id);
    return item ? [{ item, joinClicks: Number(join_clicks) }] : [];
  });
}
