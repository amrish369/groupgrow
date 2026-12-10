import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import {
  parsePage,
  searchTerm,
  toCommunityCard,
  type CommunityListing,
  type PublicCategory,
} from "@/lib/community-data";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Communities",
  description: "Browse approved Telegram and WhatsApp communities across India on GroupGrow.",
  alternates: { canonical: "/explore" },
};

type SearchParams = {
  q?: string | string[];
  category?: string | string[];
  platform?: string | string[];
  page?: string | string[];
};

function getParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value ?? "").trim();
}

function makePageHref(params: URLSearchParams, page: number): string {
  const next = new URLSearchParams(params);
  next.set("page", String(page));
  return `/explore?${next.toString()}`;
}

export default async function Explore({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const resolved = (await searchParams) ?? {};
  const q = searchTerm(getParam(resolved.q));
  const categorySlug = getParam(resolved.category).toLowerCase().slice(0, 80);
  const platform = getParam(resolved.platform).toLowerCase();
  const page = parsePage(resolved.page);

  let rows: CommunityListing[] = [];
  let categories: PublicCategory[] = [];
  let total = 0;
  let errorMessage: string | null = null;

  try {
    const supabase = await createClient();
    const [categoryResult, listingsResult] = await Promise.all([
      supabase.from("categories").select("name, slug").eq("is_active", true).order("sort_order"),
      (async () => {
        let query = supabase
          .from("communities")
          .select(
            "id, name, platform, description, language, category:categories!communities_category_id_fkey(name,slug)",
            { count: "exact" },
          )
          .eq("moderation_status", "approved")
          .eq("is_active", true)
          .order("created_at", { ascending: false });

        if (platform === "telegram" || platform === "whatsapp") {
          query = query.eq("platform", platform);
        }
        if (categorySlug) query = query.eq("category.slug", categorySlug);
        if (q) {
          query = query.or(
            `name.ilike.%${q}%,description.ilike.%${q}%,language.ilike.%${q}%`,
          );
        }
        const from = (page - 1) * 12;
        return query.range(from, from + 11);
      })(),
    ]);

    if (categoryResult.error || listingsResult.error) {
      console.error(
        "Failed to load explore data:",
        categoryResult.error?.message ?? listingsResult.error?.message,
      );
      errorMessage = "Community listings are temporarily unavailable. Please try again later.";
    } else {
      categories = (categoryResult.data ?? []) as PublicCategory[];
      rows = (listingsResult.data ?? []) as unknown as CommunityListing[];
      total = listingsResult.count ?? 0;
    }
  } catch (error) {
    console.error("Failed to connect to community data:", error);
    errorMessage = "Community listings are temporarily unavailable. Please try again later.";
  }

  const cards = rows.map(toCommunityCard);
  const pageCount = Math.ceil(total / 12);
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (categorySlug) params.set("category", categorySlug);
  if (platform === "telegram" || platform === "whatsapp") params.set("platform", platform);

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
            Discover approved Telegram and WhatsApp communities across India.
          </p>
        </div>

        <form className="glass mt-8 grid gap-3 rounded-2xl p-4 md:grid-cols-[1fr_180px_180px_auto]" method="get">
          <label className="block">
            <span className="sr-only">Search communities</span>
            <input name="q" defaultValue={q} className="input" placeholder="Search by name, description, or language..." maxLength={80} />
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
            <select name="category" defaultValue={categorySlug} className="input">
              <option value="">All categories</option>
              {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
          </label>
          <button type="submit" className="btn-primary md:self-stretch">Search</button>
        </form>

        {errorMessage && (
          <div role="alert" className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">
            {errorMessage}
          </div>
        )}

        {!errorMessage && (
          <>
            <div className="mt-8 flex items-center justify-between gap-4 text-sm text-zinc-400">
              <p>{total} {total === 1 ? "community" : "communities"} found</p>
              {(q || categorySlug || platform || page > 1) && <Link href="/explore" className="text-zinc-300 transition hover:text-white">Clear filters</Link>}
            </div>

            {cards.length === 0 ? (
              <div className="card mt-6 p-10 text-center">
                <h2 className="text-xl font-bold">No communities found</h2>
                <p className="mt-2 text-zinc-400">Try different filters. Only approved live listings are shown.</p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((item) => <CommunityCard key={item.id} item={item} />)}
              </div>
            )}

            {pageCount > 1 && (
              <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
                {page > 1 ? <Link className="btn-secondary" href={makePageHref(params, page - 1)}>Previous</Link> : <span className="btn-secondary opacity-40">Previous</span>}
                <span className="text-sm text-zinc-400">Page {page} of {pageCount}</span>
                {page < pageCount ? <Link className="btn-secondary" href={makePageHref(params, page + 1)}>Next</Link> : <span className="btn-secondary opacity-40">Next</span>}
              </nav>
            )}
          </>
        )}
      </main>
    </>
  );
}
