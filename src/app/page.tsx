import Link from "next/link";
import {
  Search,
  Users,
  Megaphone,
  ShieldCheck,
  ChartNoAxesCombined,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import {
  getHomepageCommunities,
  getTrendingCommunities,
  type PublicCategory,
  type TrendingCommunity,
} from "@/lib/community-data";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const features = [
  {
    icon: Search,
    title: "Discover groups",
    description: "Search and discover communities across interests, languages, and platforms.",
  },
  {
    icon: Megaphone,
    title: "Promote groups",
    description: "Submit your Telegram or WhatsApp community for free and get discovered.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Growth measurement",
    description: "Aggregate visits, shares, and join-link clicks help us improve community discovery.",
  },
  {
    icon: ShieldCheck,
    title: "Verification",
    description: "Moderation and owner verification help keep listings trustworthy.",
  },
];

export default async function Home() {
  let listings: Awaited<ReturnType<typeof getHomepageCommunities>> = { data: [], error: false };
  let categories: PublicCategory[] = [];
  let trending: TrendingCommunity[] = [];
  let dataUnavailable = false;
  try {
    const supabase = await createClient();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const adminClient = serviceKey && supabaseUrl
      ? createAdminClient(supabaseUrl, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        })
      : null;
    const [homepageResult, categoriesResult, trendingResult] = await Promise.all([
      getHomepageCommunities(supabase),
      supabase.from("categories").select("name, slug").eq("is_active", true).order("sort_order"),
      adminClient ? getTrendingCommunities(adminClient) : Promise.resolve([]),
    ]);
    listings = homepageResult;
    trending = trendingResult;
    if (categoriesResult.error) {
      console.error("Failed to load homepage categories:", categoriesResult.error.message);
      dataUnavailable = true;
    } else {
      categories = (categoriesResult.data ?? []) as PublicCategory[];
    }
    dataUnavailable ||= homepageResult.error;
  } catch (error) {
    console.error("Failed to connect to homepage data:", error);
    dataUnavailable = true;
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "GroupGrow",
    url: appUrl,
    description:
      "Find Telegram groups and WhatsApp communities in India by interest, language, and category. Free community discovery and listings.",
    potentialAction: {
      "@type": "SearchAction",
      target: `${appUrl}/explore?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <Header />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        <section className="hero-glow border-b border-white/5">
          <div className="container py-20 text-center md:py-28">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/5 px-4 py-2 text-xs font-semibold tracking-[.18em] text-violet-200 uppercase">
              <Sparkles size={14} />
              India&apos;s community discovery platform
            </p>
            <h1 className="mx-auto max-w-4xl text-5xl font-black leading-[1.05] tracking-tight md:text-7xl">
              Discover. Promote.
              <br />
              <span className="gradient-text">Grow together.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-zinc-400">
              Find Telegram groups and WhatsApp communities across India. Browse by category and language — or list your community free.
            </p>
            <div className="mx-auto mt-9 flex max-w-xl flex-col justify-center gap-3 sm:flex-row">
              <Link href="/explore" className="btn-primary">
                Explore communities <ArrowRight size={17} />
              </Link>
              <Link href="/submit" className="btn-secondary">
                Submit Your Community for Free
              </Link>
            </div>

            <form action="/explore" method="get" className="glass mx-auto mt-12 flex max-w-2xl items-center gap-3 rounded-2xl p-3 text-left">
              <label htmlFor="home-search" className="sr-only">
                Search communities
              </label>
              <Search className="ml-2 shrink-0 text-zinc-400" size={21} />
              <input
                id="home-search"
                name="q"
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-zinc-500"
                placeholder="Search communities, descriptions or languages..."
              />
              <button type="submit" className="btn-primary !px-5 !py-3 text-sm">
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-2"><Users size={14} className="text-zinc-400" /> Free listings</span>
              <span>Telegram + WhatsApp</span>
              <span>India first</span>
            </div>
          </div>
        </section>

        <section className="container py-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-violet-300">Fresh from the directory</p>
              <h2 className="mt-2 text-3xl font-bold">Recently added communities</h2>
            </div>
            <Link href="/explore" className="text-sm text-zinc-300 transition hover:text-white">
              View all →
            </Link>
          </div>
          {dataUnavailable ? (
            <p role="status" className="card p-6 text-sm text-zinc-400">Live community data is temporarily unavailable.</p>
          ) : listings.data.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {listings.data.map((item) => <CommunityCard key={item.id} item={item} />)}
            </div>
          ) : (
            <p className="card p-6 text-sm text-zinc-400">No approved communities are listed yet.</p>
          )}
        </section>

        {trending.length > 0 && (
          <section className="container pb-12" aria-labelledby="trending-heading">
            <div className="mb-8">
              <p className="text-sm text-violet-300">Based on actual join-link activity</p>
              <h2 id="trending-heading" className="mt-2 text-3xl font-bold">Most-clicked join links this week</h2>
              <p className="mt-2 text-sm text-zinc-500">Ranked by recorded join-link clicks in the last seven days. Clicks do not confirm completed joins.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trending.map(({ item, joinClicks }) => (
                <div key={item.id}>
                  <CommunityCard item={item} />
                  <p className="px-2 pt-2 text-xs text-zinc-500">{joinClicks} recorded join {joinClicks === 1 ? "click" : "clicks"} this week</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="categories" className="container py-12">
          <div className="mb-7">
            <p className="text-sm text-violet-300">Browse by interest</p>
            <h2 className="mt-2 text-3xl font-bold">Discover your category</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map(({ name, slug }) => (
              <Link
                href={`/category/${encodeURIComponent(slug)}`}
                key={name}
                className="card flex items-center justify-between p-4 text-sm font-semibold text-zinc-100"
              >
                <span>{name}</span>
                <span className="text-zinc-500" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="container py-16">
          <div className="mb-8">
            <p className="text-sm text-violet-300">Built for trust and growth</p>
            <h2 className="mt-2 text-3xl font-bold">Everything you need to get discovered</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="card p-7">
                  <div className="inline-flex rounded-2xl border border-white/10 bg-white/5 p-3 text-violet-200">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-5 text-2xl font-bold">{feature.title}</h3>
                  <p className="mt-2 leading-7 text-zinc-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="container pb-20">
          <div className="card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-12">
            <div>
              <p className="text-sm text-violet-300">Your community belongs here</p>
              <h2 className="mt-2 text-3xl font-bold">Get your community discovered for free</h2>
              <p className="mt-2 max-w-xl text-zinc-400">
                Reach people looking for Telegram and WhatsApp communities in your category. Create a free listing, share your GroupGrow page, and help new members find you.
              </p>
            </div>
            <Link href="/submit" className="btn-primary">
              Submit Your Community for Free <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8">
        <div className="container flex flex-col justify-between gap-4 text-sm text-zinc-500 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-zinc-300">GroupGrow</p>
            <p className="mt-1">© {new Date().getFullYear()} GroupGrow. Discover. Promote. Grow.</p>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/explore" className="transition hover:text-zinc-300">Explore</Link>
            <Link href="/submit" className="transition hover:text-zinc-300">Submit</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
