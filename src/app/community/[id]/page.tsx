import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Globe, Languages, Tag } from "lucide-react";
import { cache } from "react";
import { Header } from "@/components/header";
import { ReportLinkForm } from "./report-link-form";
import { ShareCommunityButton } from "@/components/share-community-button";
import { JoinCommunityLink } from "@/components/join-community-link";
import { CommunityAvatar } from "@/components/community-avatar";
import { createClient } from "@/lib/supabase/server";
import {
  getSafeInviteUrl,
  toCommunityCard,
  type CommunityCardData,
  type CommunityListing,
} from "@/lib/community-data";

export const dynamic = "force-dynamic";

type CommunityDetails = CommunityCardData & { inviteUrl: string | null };

const getCommunity = cache(async (id: string): Promise<CommunityDetails | null> => {
  const hasSupabaseConfig =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  if (!hasSupabaseConfig) {
    throw new Error("Community detail requires Supabase configuration.");
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("communities")
      .select("id, name, platform, logo_path, community_type, verification_status, description, language, invite_url, category:categories!communities_category_id_fkey(name,slug)")
      .eq("id", id)
      .eq("moderation_status", "approved")
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      console.error("Failed to load community:", error.message);
      throw new Error("Unable to load community details.");
    }
    if (!data) return null;
    const row = data as unknown as CommunityListing;
    return {
      ...toCommunityCard(row),
      inviteUrl: row.invite_url ? getSafeInviteUrl(row.platform, row.invite_url) : null,
    };
  } catch (error) {
    if (error instanceof Error && error.message === "Unable to load community details.") throw error;
    console.error("Failed to connect to community data.");
    throw new Error("Unable to load community details.");
  }
});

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
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${community.name} on GroupGrow` }],
    },
    twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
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
              <CommunityAvatar
                name={community.name}
                initials={community.initials}
                imageUrl={community.logoUrl}
                size="detail"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-black tracking-tight md:text-4xl">{community.name}</h1>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">
                    {community.platform}
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">{community.communityType}</span>
                  {community.verified && <span className="rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1 text-xs text-emerald-200">Verified</span>}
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
              Continue to the original platform to join. Only links from approved, active listings are shown here.
            </p>
            {community.inviteUrl ? (
              <JoinCommunityLink
                href={community.inviteUrl}
                communityId={community.id}
                platform={community.platform}
              />
            ) : (
              <p role="status" className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-100">
                A verified join link is not available for this listing.
              </p>
            )}
            <p className="mt-4 text-xs leading-6 text-zinc-500">
              Listing status: approved for public discovery.
            </p>
            <ShareCommunityButton
              communityId={community.id}
              name={community.name}
              platform={community.platform}
            />
            <ReportLinkForm communityId={community.id} />
          </aside>
        </div>
      </main>
    </>
  );
}
