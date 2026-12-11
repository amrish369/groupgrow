import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  let communities: { id: string; updated_at: string; category_id: string | null }[] = [];
  try {
    const supabase = await createClient();
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase
        .from("communities")
        .select("id, updated_at, category_id")
        .eq("moderation_status", "approved")
        .eq("is_active", true)
        .order("id")
        .range(from, from + 999);
      if (error) {
        console.error("Failed to load sitemap communities:", error.message);
        communities = [];
        break;
      }
      const batch = (data ?? []) as { id: string; updated_at: string; category_id: string | null }[];
      communities.push(...batch);
      if (batch.length < 1000) break;
    }
  } catch (error) {
    console.error("Failed to connect for sitemap generation:", error);
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/explore`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${base}/submit`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const communityRoutes: MetadataRoute.Sitemap = communities.map(({ id, updated_at }) => ({
    url: `${base}/community/${id}`,
    lastModified: updated_at,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const populatedCategoryIds = [...new Set(communities.flatMap(({ category_id }) => category_id ? [category_id] : []))];
  let categoryRoutes: MetadataRoute.Sitemap = [];
  if (populatedCategoryIds.length) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.from("categories")
        .select("slug")
        .eq("is_active", true)
        .in("id", populatedCategoryIds);
      if (error) {
        console.error("Failed to load sitemap categories:", error.message);
      } else {
        categoryRoutes = (data ?? []).map(({ slug }) => ({
          url: `${base}/category/${slug}`,
          changeFrequency: "daily" as const,
          priority: 0.7,
        }));
      }
    } catch {
      console.error("Failed to connect for sitemap categories.");
    }
  }

  return [...staticRoutes, ...categoryRoutes, ...communityRoutes];
}
