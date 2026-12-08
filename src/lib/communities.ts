import { categoryBySlug } from "./categories";
import { communities as sampleCommunities } from "./sample-data";
import { toIlikePattern, type ExploreFilters, type Platform } from "./search-params";
import { getPublicSupabase } from "./supabase/public-client";

export type CommunityListing = {
  id: string;
  name: string;
  slug: string;
  platform: Platform;
  communityType: "group" | "channel";
  category: string | null;
  language: string;
  description: string;
  inviteUrl: string | null;
  verified: boolean;
};

export type CommunityResult = {
  items: CommunityListing[];
  source: "database" | "sample";
  error?: string;
  limit: number;
};

export const EXPLORE_LIMIT = 60;

type Row = {
  id: string; name: string; slug: string; platform: Platform; community_type: "group" | "channel";
  language: string; description: string; invite_url: string; verification_status: string;
  categories: { name: string; slug: string } | { name: string; slug: string }[] | null;
};

function mapRow(r: Row): CommunityListing {
  const cat = Array.isArray(r.categories) ? r.categories[0] : r.categories;
  return {
    id: r.id, name: r.name, slug: r.slug, platform: r.platform, communityType: r.community_type,
    category: cat?.name ?? null, language: r.language, description: r.description,
    inviteUrl: safeInviteUrl(r.invite_url), verified: r.verification_status === "verified",
  };
}

/** Only allow Telegram / WhatsApp invite links to be rendered as join links. */
export function safeInviteUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    const allowed = ["t.me", "telegram.me", "chat.whatsapp.com", "whatsapp.com", "www.whatsapp.com"];
    return u.protocol === "https:" && allowed.includes(host) ? u.toString() : null;
  } catch {
    return null;
  }
}

export function filterSample(filters: ExploreFilters): CommunityListing[] {
  const term = filters.q.toLowerCase();
  const catName = categoryBySlug(filters.category)?.name;
  return sampleCommunities
    .map<CommunityListing>((c) => ({
      id: c.id, name: c.name, slug: c.id, platform: c.platform.toLowerCase() as Platform, communityType: "group",
      category: c.category, language: c.language, description: c.description, inviteUrl: null, verified: false,
    }))
    .filter((c) => !filters.platform || c.platform === filters.platform)
    .filter((c) => !catName || c.category === catName)
    .filter((c) => !term || `${c.name} ${c.description} ${c.category ?? ""}`.toLowerCase().includes(term));
}

export async function searchCommunities(filters: ExploreFilters, limit = EXPLORE_LIMIT): Promise<CommunityResult> {
  const supabase = getPublicSupabase();
  if (!supabase) return { items: filterSample(filters).slice(0, limit), source: "sample", limit };

  const select =
    "id,name,slug,platform,community_type,language,description,invite_url,verification_status," +
    (filters.category ? "categories!inner(name,slug)" : "categories(name,slug)");

  let query = supabase
    .from("communities")
    .select(select)
    .eq("moderation_status", "approved")
    .eq("is_active", true);

  if (filters.platform) query = query.eq("platform", filters.platform);
  if (filters.category) query = query.eq("categories.slug", filters.category);
  const pattern = toIlikePattern(filters.q);
  if (pattern) query = query.or(`name.ilike.${pattern},description.ilike.${pattern}`);

  const { data, error } = await query
    .order("verification_status", { ascending: false })
    .order("approved_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("searchCommunities failed", error.message);
    return { items: [], source: "database", error: "Communities could not be loaded right now. Please try again.", limit };
  }
  return { items: ((data ?? []) as unknown as Row[]).map(mapRow), source: "database", limit };
}
