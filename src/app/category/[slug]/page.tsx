import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import { createClient } from "@/lib/supabase/server";
import { toCommunityCard, type CommunityListing } from "@/lib/community-data";

export const dynamic = "force-dynamic";

type CategoryRow = { id: string; name: string; slug: string; description: string | null };

async function getCategory(slug: string): Promise<CategoryRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories")
    .select("id, name, slug, description")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) {
    console.error("Failed to load category landing page:", error.message);
    return null;
  }
  return data as CategoryRow | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: true } };
  const supabase = await createClient();
  const { count } = await supabase.from("communities").select("id", { count: "exact", head: true })
    .eq("category_id", category.id).eq("moderation_status", "approved").eq("is_active", true);
  const description = category.description?.trim() ||
    `Explore approved ${category.name} Telegram groups and WhatsApp communities in India. Browse real listings by platform and language, and submit your own community for free.`;
  return {
    title: `${category.name} Telegram Groups & WhatsApp Communities in India`,
    description: description.slice(0, 160),
    alternates: { canonical: `/category/${category.slug}` },
    robots: count ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: `${category.name} Communities in India | GroupGrow`,
      description: description.slice(0, 200),
      url: `/category/${category.slug}`,
      type: "website",
    },
    twitter: { card: "summary", title: `${category.name} Communities in India`, description: description.slice(0, 200) },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase.from("communities")
    .select("id, name, platform, logo_path, community_type, verification_status, description, language, category:categories!communities_category_id_fkey(name,slug)")
    .eq("category_id", category.id)
    .eq("moderation_status", "approved")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(48);
  if (error) console.error("Failed to load category communities:", error.message);
  const listings = ((data ?? []) as unknown as CommunityListing[]).map(toCommunityCard);
  const intro = category.description?.trim() ||
    `Explore approved ${category.name} communities from across India. Compare Telegram and WhatsApp listings, check the language and community type, then visit the detail page to join.`;

  return (
    <>
      <Header />
      <main className="container py-12 md:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
          <Link href="/" className="hover:text-white">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/#categories" className="hover:text-white">Categories</Link>
          <span className="mx-2">/</span>
          <span className="text-zinc-300">{category.name}</span>
        </nav>
        <div className="mt-7 max-w-3xl">
          <p className="text-sm text-violet-300">India community directory</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight md:text-5xl">
            {category.name} Telegram Groups &amp; WhatsApp Communities in India
          </h1>
          <p className="mt-4 leading-7 text-zinc-400">{intro}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link className="btn-secondary" href={`/explore?category=${encodeURIComponent(category.slug)}&platform=telegram`}>Telegram communities</Link>
            <Link className="btn-secondary" href={`/explore?category=${encodeURIComponent(category.slug)}&platform=whatsapp`}>WhatsApp communities</Link>
          </div>
        </div>
        <section className="mt-10" aria-labelledby="category-listings">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-zinc-500">Approved directory listings</p>
              <h2 id="category-listings" className="mt-1 text-2xl font-bold">{category.name} communities</h2>
            </div>
            <Link href="/submit" className="text-sm font-semibold text-violet-200 hover:text-white">
              List your community free →
            </Link>
          </div>
          {error ? (
            <p role="alert" className="card p-6 text-zinc-300">Listings are temporarily unavailable. Please try again later.</p>
          ) : listings.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((item) => <CommunityCard key={item.id} item={item} />)}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="font-semibold">No approved listings in this category yet.</p>
              <p className="mt-2 text-sm text-zinc-400">Be among the first to submit a community for review.</p>
              <Link href="/submit" className="btn-primary mt-5">Submit Your Community for Free</Link>
            </div>
          )}
        </section>
        <p className="mt-10 text-sm text-zinc-500">
          Browse all <Link href="/explore" className="text-zinc-300 underline underline-offset-4 hover:text-white">Telegram and WhatsApp communities in India</Link>.
        </p>
      </main>
    </>
  );
}
