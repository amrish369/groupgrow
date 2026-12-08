import Link from "next/link";
import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import { SearchForm } from "@/components/search-form";
import { CATEGORIES, categoryBySlug } from "@/lib/categories";
import { searchCommunities } from "@/lib/communities";
import { buildExploreHref, parseExploreParams } from "@/lib/search-params";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props) {
  const f = parseExploreParams(await searchParams);
  const cat = categoryBySlug(f.category)?.name;
  return { title: `${cat ? `${cat} communities` : "Explore communities"} — GroupGrow` };
}

export default async function Explore({ searchParams }: Props) {
  const filters = parseExploreParams(await searchParams);
  const result = await searchCommunities(filters);
  const activeCat = categoryBySlug(filters.category);
  const hasFilters = Boolean(filters.q || filters.category || filters.platform);
  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-sm transition ${active ? "border-violet-300 bg-violet-400/15 text-white" : "border-white/10 text-zinc-300 hover:border-white/30"}`;

  return <><Header/><main className="container py-14">
    <p className="text-sm text-violet-300">Discover</p>
    <h1 className="mt-2 text-4xl font-black">{activeCat ? `${activeCat.name} communities` : "Explore communities"}</h1>
    {result.source === "sample" && <p className="mt-3 text-sm text-amber-300/90">Showing sample listings — connect Supabase (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY) to load real communities.</p>}

    <div className="mt-8"><SearchForm filters={filters} showPlatform/></div>

    <nav aria-label="Categories" className="mt-6 flex flex-wrap gap-2">
      <Link href={buildExploreHref({ ...filters, category: undefined })} className={chip(!filters.category)}>All</Link>
      {CATEGORIES.map((c) => <Link key={c.slug} href={buildExploreHref({ ...filters, category: c.slug })} className={chip(filters.category === c.slug)}>{c.name}</Link>)}
    </nav>

    <div className="mt-8 flex items-center justify-between gap-3 text-sm text-zinc-400">
      <span aria-live="polite">{result.error ? "" : `${result.items.length}${result.items.length >= result.limit ? "+" : ""} communit${result.items.length === 1 ? "y" : "ies"}${filters.q ? ` for “${filters.q}”` : ""}`}</span>
      {hasFilters && <Link href="/explore" className="text-zinc-300 underline-offset-4 hover:underline">Clear filters</Link>}
    </div>

    {result.error
      ? <div className="card mt-6 p-8 text-center text-zinc-300">{result.error}</div>
      : result.items.length === 0
        ? <div className="card mt-6 p-10 text-center"><p className="text-lg font-semibold">No communities found</p><p className="mt-2 text-sm text-zinc-400">Try a different word or category.</p><Link href="/submit" className="btn-secondary mt-5 inline-block text-sm">Submit your community</Link></div>
        : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.items.map((item) => <CommunityCard key={item.id} item={item}/>)}</div>}
    {result.items.length >= result.limit && <p className="mt-6 text-center text-sm text-zinc-500">Showing the first {result.limit} results — refine your search to narrow down.</p>}
  </main></>;
}
