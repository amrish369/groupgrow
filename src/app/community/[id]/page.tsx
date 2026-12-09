import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Globe, Languages, Tag } from "lucide-react";
import { Header } from "@/components/header";
import { createClient } from "@/lib/supabase/server";
import { communities as sampleCommunities, type Community } from "@/lib/sample-data";

export const revalidate = 60;

type DbCommunityRow = {
  id: string;
  name: string;
  platform: "telegram" | "whatsapp";
  description: string;
  language: string;
  categories: { name: string } | { name: string }[] | null;
};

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

async function getCommunity(id: string): Promise<Community | null> {
  const hasSupabaseConfig =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  let dbErrored = false;

  if (hasSupabaseConfig) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("communities")
        .select("id, name, platform, description, language, categories(name)")
        .eq("id", id)
        .eq("moderation_status", "approved")
        .eq("is_active", true)
        .maybeSingle();

      if (error) {
        dbErrored = true;
        console.error("Failed to load community:", error.message);
      } else if (data) {
        const row = data as DbCommunityRow;
        return {
          id: row.id,
          name: row.name,
          platform: toDisplayPlatform(row.platform),
          category: getCategoryName(row.categories),
          language: row.language,
          description: row.description,
          membersLabel: "Community listing",
          initials: getInitials(row.name),
          accent: "violet",
        };
      }
    } catch (error) {
      dbErrored = true;
      console.error("Failed to load community:", error);
    }
  }

  // Fallback to sample data only when DB is unavailable/unconfigured.
  if (!hasSupabaseConfig || dbErrored) {
    return sampleCommunities.find((item) => item.id === id) ?? null;
  }

  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const community = await getCommunity(id);
  if (!community) return { title: "Community not found" };

  const description = community.description.slice(0, 160);
  return {
    title: `${community.name} (${community.platform})`,
    description,
    alternates: { canonical: `/community/${community.id}` },
    openGraph: {
      title: `${community.name} | GroupGrow`,
      description,
      url: `/community/${community.id}`,
      type: "website",
    },
  };
}

export default async function CommunityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const community = await getCommunity(id);

  if (!community) notFound();

  return (
    <>
      <Header />
      <main className="container py-10 md:py-14">
        <Link href="/explore" className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white">
          <ArrowLeft size={16} />
          Back to explore
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
          <section className="card p-7 md:p-8">
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/30 to-cyan-400/20 text-lg font-black text-white">
                {community.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-black tracking-tight md:text-4xl">{community.name}</h1>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">
                    {community.platform}
                  </span>
                </div>
                <p className="mt-3 max-w-2xl leading-7 text-zinc-400">{community.description}</p>
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[.14em] text-zinc-500">
                  <Tag size={14} /> Category
                </div>
                <p className="mt-2 font-semibold text-zinc-100">{community.category}</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[.14em] text-zinc-500">
                  <Languages size={14} /> Language
                </div>
                <p className="mt-2 font-semibold text-zinc-100">{community.language}</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[.14em] text-zinc-500">
                  <Globe size={14} /> Region
                </div>
                <p className="mt-2 font-semibold text-zinc-100">India</p>
              </div>
            </div>
          </section>

          <aside className="card p-7">
            <p className="text-sm text-violet-300">Community access</p>
            <h2 className="mt-2 text-xl font-bold">Join this community</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-400">
              Public join links will appear here after the secure moderation and redirect flow is enabled. This keeps listings safe and prevents unreviewed links from being published.
            </p>
            <button
              type="button"
              disabled
              className="btn-primary mt-6 w-full cursor-not-allowed opacity-50"
              title="Join links will be enabled after backend moderation is implemented"
            >
              Join link coming soon
            </button>
            <p className="mt-4 text-xs leading-6 text-zinc-500">
              Listing status: visible on GroupGrow. Report or ownership features will be added with account verification.
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}
