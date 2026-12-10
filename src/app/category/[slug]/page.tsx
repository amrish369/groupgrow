import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import { createClient } from "@/lib/supabase/server";
import {
  parsePage,
  searchTerm,
  toCommunityCard,
  type CommunityListing,
  type PublicCategory,
} from "@/lib/community-data";
import { getCategorySeoContent, safeJsonLd } from "@/lib/category-seo";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 12;
const COMMUNITY_SELECT =
  "id, name, platform, logo_path, community_type, verification_status, description, language, member_count, category:categories!communities_category_id_fkey(name,slug)";

type CategoryRow = PublicCategory & {
  id: string;
  description: string | null;
};
type SearchParams = {
  q?: string | string[];
  platform?: string | string[];
  sort?: string | string[];
  page?: string | string[];
};

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value ?? "").trim();
}

async function getCategory(slug: string): Promise<CategoryRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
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
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<SearchParams>;
}): Promise<Metadata> {
  const [{ slug }, search] = await Promise.all([params, searchParams ?? Promise.resolve<SearchParams>({})]);
  const category = await getCategory(slug);
  if (!category) {
    return {
      title: "Category not found",
      robots: { index: false, follow: true },
    };
  }

  const content = getCategorySeoContent(category.slug, category.name, category.description);
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("communities")
    .select("id", { count: "exact", head: true })
    .eq("category_id", category.id)
    .eq("moderation_status", "approved")
    .eq("is_active", true);
  const hasFilters = Boolean(
    searchTerm(first(search.q)) ||
    ["telegram", "whatsapp"].includes(first(search.platform).toLowerCase()) ||
    ["popular", "alphabetical"].includes(first(search.sort).toLowerCase()),
  );
  const page = parsePage(search.page);
  const canonical = page > 1 && !hasFilters
    ? `/category/${category.slug}?page=${page}`
    : `/category/${category.slug}`;
  const title = `${category.name} Telegram Groups & WhatsApp Communities in India`;
  const description = `${content.intent}. Browse ${count ?? "approved"} approved listings on GroupGrow. Review each community's details before joining.`.slice(0, 160);

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: !error && count !== 0 && !hasFilters,
      follow: true,
    },
    openGraph: {
      title: `${category.name} Communities in India | GroupGrow`,
      description,
      url: canonical,
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${category.name} communities on GroupGrow` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} Communities in India`,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const [{ slug }, search] = await Promise.all([params, searchParams ?? Promise.resolve<SearchParams>({})]);
  const category = await getCategory(slug);
  if (!category) notFound();

  const q = searchTerm(first(search.q));
  const platform = first(search.platform).toLowerCase();
  const validPlatform = platform === "telegram" || platform === "whatsapp" ? platform : "";
  const rawSort = first(search.sort).toLowerCase();
  const sort = rawSort === "popular" || rawSort === "alphabetical" ? rawSort : "recent";
  const page = parsePage(search.page);
  const supabase = await createClient();
  let listingsQuery = supabase
    .from("communities")
    .select(COMMUNITY_SELECT, { count: "exact" })
    .eq("category_id", category.id)
    .eq("moderation_status", "approved")
    .eq("is_active", true);

  if (validPlatform) listingsQuery = listingsQuery.eq("platform", validPlatform);
  if (q) listingsQuery = listingsQuery.or(`name.ilike.%${q}%,description.ilike.%${q}%,language.ilike.%${q}%`);
  if (sort === "popular") {
    listingsQuery = listingsQuery
      .order("member_count", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
  } else if (sort === "alphabetical") {
    listingsQuery = listingsQuery.order("name", { ascending: true });
  } else {
    listingsQuery = listingsQuery.order("created_at", { ascending: false });
  }

  const [{ data, error, count }, popularResult, recentResult, categoriesResult] = await Promise.all([
    listingsQuery.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
    supabase.from("communities").select(COMMUNITY_SELECT)
      .eq("category_id", category.id).eq("moderation_status", "approved").eq("is_active", true)
      .not("member_count", "is", null).order("member_count", { ascending: false }).limit(3),
    supabase.from("communities").select(COMMUNITY_SELECT)
      .eq("category_id", category.id).eq("moderation_status", "approved").eq("is_active", true)
      .order("created_at", { ascending: false }).limit(3),
    supabase.from("categories").select("name, slug").eq("is_active", true).order("sort_order"),
  ]);

  if (error) console.error("Failed to load category communities:", error.message);
  if (popularResult.error) console.error("Failed to load popular category communities:", popularResult.error.message);
  if (recentResult.error) console.error("Failed to load recent category communities:", recentResult.error.message);
  if (categoriesResult.error) console.error("Failed to load related categories:", categoriesResult.error.message);

  const listings = ((data ?? []) as unknown as CommunityListing[]).map(toCommunityCard);
  const popular = ((popularResult.data ?? []) as unknown as CommunityListing[]).map(toCommunityCard);
  const recent = ((recentResult.data ?? []) as unknown as CommunityListing[]).map(toCommunityCard);
  const pageCount = Math.ceil((count ?? 0) / PAGE_SIZE);
  if (count && page > pageCount) notFound();
  const allCategories = (categoriesResult.data ?? []) as PublicCategory[];
  const seo = getCategorySeoContent(category.slug, category.name, category.description);
  const requestedRelated = seo.relatedSlugs
    .map((relatedSlug) => allCategories.find((item) => item.slug === relatedSlug))
    .filter((item): item is PublicCategory => Boolean(item && item.slug !== category.slug));
  const related = requestedRelated.length
    ? requestedRelated.slice(0, 4)
    : allCategories.filter((item) => item.slug !== category.slug).slice(0, 4);
  const baseHref = `/category/${encodeURIComponent(category.slug)}`;
  const makePageHref = (nextPage: number) => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (validPlatform) next.set("platform", validPlatform);
    if (sort !== "recent") next.set("sort", sort);
    if (nextPage > 1) next.set("page", String(nextPage));
    const query = next.toString();
    return query ? `${baseHref}?${query}` : baseHref;
  };
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const canonicalUrl = `${baseUrl}/category/${category.slug}`;
  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
        { "@type": "ListItem", position: 2, name: "Categories", item: `${baseUrl}/#categories` },
        { "@type": "ListItem", position: 3, name: category.name, item: canonicalUrl },
      ],
    },
    {
      "@type": "CollectionPage",
      "@id": `${canonicalUrl}#collection`,
      name: `${category.name} Telegram Groups & WhatsApp Communities`,
      description: seo.intro,
      url: canonicalUrl,
      isPartOf: { "@type": "WebSite", name: "GroupGrow", url: baseUrl },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: listings.map((item, index) => ({
          "@type": "ListItem",
          position: (page - 1) * PAGE_SIZE + index + 1,
          name: item.name,
          url: `${baseUrl}/community/${item.id}`,
        })),
      },
    },
    ...(seo.faqs.length ? [{
      "@type": "FAQPage",
      mainEntity: seo.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    }] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd({ "@context": "https://schema.org", "@graph": graph }) }}
      />
      <Header />
      <main className="container py-12 md:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
          <Link href="/" className="hover:text-white">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/#categories" className="hover:text-white">Categories</Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="text-zinc-300">{category.name}</span>
        </nav>

        <header className="mt-7 max-w-3xl">
          <p className="text-sm text-violet-300">India community directory</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight md:text-5xl">
            {category.name} Telegram Groups &amp; WhatsApp Communities in India
          </h1>
          <p className="mt-4 leading-7 text-zinc-400">{seo.intro}</p>
          <p className="mt-3 text-sm leading-6 text-zinc-500">{seo.safety}</p>
        </header>

        <form action={baseHref} method="get" className="glass mt-7 grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label>
            <span className="sr-only">Search {category.name} communities</span>
            <input className="input" type="search" name="q" defaultValue={q} maxLength={80} placeholder={`Search ${category.name} communities`} />
          </label>
          <label>
            <span className="sr-only">Filter by platform</span>
            <select className="input" name="platform" defaultValue={validPlatform}>
              <option value="">All platforms</option>
              <option value="telegram">Telegram</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Sort communities</span>
            <select className="input" name="sort" defaultValue={sort}>
              <option value="recent">Recently added</option>
              <option value="popular">Most members</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </label>
          <button type="submit" className="btn-primary">Search communities</button>
        </form>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="btn-secondary" href={`${baseHref}?platform=telegram`}>Telegram communities</Link>
          <Link className="btn-secondary" href={`${baseHref}?platform=whatsapp`}>WhatsApp communities</Link>
        </div>

        {!q && !validPlatform && sort === "recent" && popular.length > 0 && (
          <section className="mt-10" aria-labelledby="category-popular">
            <div className="mb-4">
              <p className="text-sm text-violet-300">Member counts shown only when provided</p>
              <h2 id="category-popular" className="mt-1 text-2xl font-bold">Popular {category.name} communities</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {popular.map((item) => <CommunityCard key={`popular-${item.id}`} item={item} />)}
            </div>
          </section>
        )}

        {!q && !validPlatform && sort === "recent" && recent.length > 0 && (
          <section className="mt-10" aria-labelledby="category-recent">
            <div className="mb-4">
              <p className="text-sm text-violet-300">Recently added</p>
              <h2 id="category-recent" className="mt-1 text-2xl font-bold">New {category.name} communities</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((item) => <CommunityCard key={`recent-${item.id}`} item={item} />)}
            </div>
          </section>
        )}

        <section className="mt-10" aria-labelledby="category-listings">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-zinc-500">Approved, active directory listings</p>
              <h2 id="category-listings" className="mt-1 text-2xl font-bold">
                {q ? `Results for “${q}”` : `${category.name} communities`}
              </h2>
              <p className="mt-1 text-sm text-zinc-500">{count ?? 0} {count === 1 ? "community" : "communities"} found</p>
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
              <p className="font-semibold">No approved listings match this category or search yet.</p>
              <p className="mt-2 text-sm text-zinc-400">Only approved and active communities appear here.</p>
              <Link href="/submit" className="btn-primary mt-5">Submit a community</Link>
            </div>
          )}

          {pageCount > 1 && (
            <nav aria-label="Category pagination" className="mt-8 flex items-center justify-center gap-4">
              {page > 1
                ? <Link className="btn-secondary" href={makePageHref(page - 1)}>Previous</Link>
                : <span className="btn-secondary opacity-40">Previous</span>}
              <span className="text-sm text-zinc-400">Page {page} of {pageCount}</span>
              {page < pageCount
                ? <Link className="btn-secondary" href={makePageHref(page + 1)}>Next</Link>
                : <span className="btn-secondary opacity-40">Next</span>}
            </nav>
          )}
        </section>

        {related.length > 0 && (
          <nav className="mt-12" aria-label="Related categories">
            <h2 className="text-xl font-bold">Explore related categories</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link className="btn-secondary" href={`/category/${encodeURIComponent(item.slug)}`}>{item.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <section className="mt-12 max-w-3xl" aria-labelledby="category-guide">
          <h2 id="category-guide" className="text-2xl font-bold">Finding the right {category.name} community</h2>
          <p className="mt-3 leading-7 text-zinc-400">
            Use the platform and search filters to narrow the approved listings. Open a community detail page to review its description, language and type before following the join link. Listings are operated by their own admins; use care with personal information and independently verify consequential claims.
          </p>
          <h2 className="mt-8 text-2xl font-bold">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {seo.faqs.map((faq) => (
              <details key={faq.question} className="card p-5">
                <summary className="cursor-pointer font-semibold text-zinc-100">{faq.question}</summary>
                <p className="mt-3 leading-7 text-zinc-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="mt-10 text-sm text-zinc-500">
          Browse all <Link href="/explore" className="text-zinc-300 underline underline-offset-4 hover:text-white">Telegram and WhatsApp communities in India</Link>.
        </p>
      </main>
    </>
  );
}
