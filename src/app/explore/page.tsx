import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import { createClient } from "@/lib/supabase/server";
import type { Community } from "@/lib/sample-data";

export const revalidate = 60;

export default async function Explore() {
  let communities: Community[] = [];
  let connectionError = false;

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("communities")
      .select(`
        id,
        name,
        platform,
        description,
        language,
        categories(name)
      `)
      .eq("moderation_status", "approved")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    communities = (data ?? []).map((item) => {
      const categoryRelation = item.categories;
      const category = Array.isArray(categoryRelation)
        ? categoryRelation[0]
        : categoryRelation;

      return {
        id: item.id,
        name: item.name,
        platform:
          item.platform === "telegram" ? "Telegram" : "WhatsApp",
        category: category?.name ?? "General",
        language: item.language,
        description: item.description,
        membersLabel: "Community listing",
        initials: item.name
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase(),
        accent: "violet",
      };
    });
  } catch (error) {
    console.error("Explore database error:", error);
    connectionError = true;
  }

  return (
    <>
      <Header />
      <main className="container py-14">
        <p className="text-sm text-violet-300">Discover</p>
        <h1 className="mt-2 text-4xl font-black">
          Explore communities
        </h1>
        <p className="mt-3 text-zinc-400">
          Discover Telegram and WhatsApp communities across India.
        </p>

        {connectionError ? (
          <div className="card mt-8 p-6 text-zinc-300">
            Communities could not be loaded. Please try again later.
          </div>
        ) : communities.length === 0 ? (
          <div className="card mt-8 p-8 text-center">
            <h2 className="text-xl font-bold">
              No communities available yet
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Approved community listings will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {communities.map((item) => (
              <CommunityCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
