"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { trackGrowthEvent } from "@/components/growth-tracker";

export function ShareCommunityButton({
  communityId,
  name,
  platform,
}: {
  communityId: string;
  name: string;
  platform: string;
}) {
  const [message, setMessage] = useState("");

  async function share() {
    const url = new URL(`/community/${communityId}`, window.location.origin);
    url.searchParams.set("ref", communityId);
    const shareData = {
      title: `${name} on ${platform} | GroupGrow`,
      text: `Discover ${name}, a ${platform} community listed on GroupGrow.`,
      url: url.toString(),
    };
    trackGrowthEvent("share_click", communityId);
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setMessage("Thanks for sharing this listing.");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setMessage("Sharing was unavailable. Copy the page link from your browser.");
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      setMessage("Referral link copied. Share it with your community.");
    } catch {
      setMessage("Copy this page link to share the listing.");
    }
  }

  return (
    <div>
      <p className="mt-4 text-xs leading-5 text-zinc-500">
        Own this community? Share its GroupGrow page with your members to help others discover it.
      </p>
      <button type="button" onClick={share} className="btn-secondary mt-3 w-full">
        <Share2 size={16} /> Share this listing
      </button>
      {message && <p role="status" className="mt-2 text-xs text-zinc-400">{message}</p>}
    </div>
  );
}
