import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import { createClient } from "@/lib/supabase/server";
import { communities as sampleCommunities, type Community } from "@/lib/sample-data";
import type { Metadata } from "next";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Explore Communities",
  description: "Browse Telegram and WhatsApp communities across India on GroupGrow.",
  alternates: { canonical: "/explore" },
};

type DbCommunityRow = {
  id: string;
  name: string;
  platform: "telegram" | "whatsapp";
  description: string;
  language: string;
  categories: { name: string } | { name: string }[] | null;
};

type SearchParams = {
  q?: string | string[];
  category?: string | string[];
  platform?: string | string[];
};

function getParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function toDisplayPlatform(platform: DbCommunityRow["platform"]): Community["platform"] {
  return platform === "telegram" ? "Telegram" : "WhatsApp";
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = (parts.length >= 2 ? parts.slice(0, 2) : [parts[0] ?? "G", parts[1] ?? "G"]).map(
    (p) => p[0] ?? "",
  );
  return letters.join("").slice(0, 2).toUpperCase() || "GG";
}

function getCategoryName(categories: DbCommunityRow["categories"]) {
  if (!categories) return "Community";
  if (Array.isArray(categories)) return categories[0]?.name ?? "Community";
  return categories.name ?? "Community";
}

function matchesQuery(item: Community, q: string) {
  if (!q) return true;
  const haystack = `${item.name} ${item.description} ${item.category} ${item.language} ${item.platform}`.toLowerCase();
  return haystack.includes(q.toLowerCase());
}

export default async function Explore({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const q = getParam(resolvedSearchParams.q).trim().slice(0, 80);
  const category = getParam(resolvedSearchParams.category).trim().slice(0, 60);
  const platform = getParam(resolvedSearchParams.platform).trim().toLowerCase();

  let communities: Community[] = [];
  let connectionError = false;
  let usedSampleData = false;

  const hasSupabaseConfig =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  if (hasSupabaseConfig) {
    try {
      const supabase = await createClient();
      let query = supabase
        .from("communities")
        .select("id, name, platform, description, language, categories(name)")
        .eq("moderation_status", "approved")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(60);

      if (platform === "telegram" || platform === "whatsapp") {
        query = query.eq("platform", platform);
      }

      const { data, error } = await query;

      if (error) {
        connectionError = true;
        console.error("Failed to load communities:", error.message);
      } else if (data) {
        communities = (data as DbCommunityRow[]).map((row) => ({
          id: row.id,
          name: row.name,
          platform: toDisplayPlatform(row.platform),
          category: getCategoryName(row.categories),
          language: row.language,
          description: row.description,
          membersLabel: "Community listing",
          initials: getInitials(row.name),
          accent: "violet",
        }));
      }
    } catch (error) {
      connectionError = true;
      console.error("Failed to load communities:", error);
    }
  }

  // Fallback to sample data when DB is unavailable/unconfigured so the page remains useful.
  if (communities.length === 0 && (!hasSupabaseConfig || connectionError)) {
    communities = sampleCommunities;
    usedSampleData = true;
  }

  const filtered = communities.filter((item) => {
    const matchesCategory = !category || item.category.toLowerCase() === category.toLowerCase();
    const matchesPlatform =
      !platform ||
      (platform === "telegram" && item.platform === "Telegram") ||
      (platform === "whatsapp" && item.platform === "WhatsApp");
    return matchesCategory && matchesPlatform && matchesQuery(item, q);
  });

  return (
    <>
      <Header />
      <main className="container py-14">
        <div className="max-w-2xl">
          <p className="text-sm text-violet-300">Browse communities</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight md:text-5xl">
            Explore groups &amp; channels
          </h1>
          <p className="mt-3 leading-7 text-zinc-400">
            Discover Telegram and WhatsApp communities across India. Listings are reviewed before they appear publicly.
          </p>
        </div>

        <form className="glass mt-8 grid gap-3 rounded-2xl p-4 md:grid-cols-[1fr_180px_180px_auto]" method="get">
          <label className="block">
            <span className="sr-only">Search communities</span>
            <input
              name="q"
              defaultValue={q}
              className="input"
              placeholder="Search by name, topic, or language..."
              maxLength={80}
            />
          </label>
          <label className="block">
            <span className="sr-only">Platform</span>
            <select name="platform" defaultValue={platform} className="input">
              <option value="">All platforms</option>
              <option value="telegram">Telegram</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Category</span>
            <input
              name="category"
              defaultValue={category}
              className="input"
              placeholder="Category"
              maxLength={60}
            />
          </label>
          <button type="submit" className="btn-primary md:self-stretch">
            Search
          </button>
        </form>

        {usedSampleData && (
          <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-100">
            Showing sample listings because live community data is unavailable in this environment.
          </div>
        )}

        {!usedSampleData && connectionError && (
          <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">
            We couldn&apos;t load some community data right now. Please try again shortly.
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-4 text-sm text-zinc-400">
          <p>{filtered.length} {filtered.length === 1 ? "community" : "communities"} shown</p>
          {(q || category || platform) && (
            <a href="/explore" className="text-zinc-300 transition hover:text-white">
              Clear filters
            </a>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="card mt-6 p-10 text-center">
            <h2 className="text-xl font-bold">No communities found</h2>
            <p className="mt-2 text-zinc-400">
              Try a different search, or submit your community so others can discover it.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <CommunityCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
