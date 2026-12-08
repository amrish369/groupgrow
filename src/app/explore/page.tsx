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
      .select`
        id,
        name,
        platform,
        description,
        language,
        categories(name)
      `
      .eq("moderation_status", "approved")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      connectionError = true;
      console.error(error);
    }

    if (data) {
      communities = data;
    }
  } catch (error) {
    connectionError = true;
    console.error(error);
  }

  const initials = communities.map((word: string) => word[0] ?? "");

  return (
    // ...
  );
}
