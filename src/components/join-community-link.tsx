"use client";

import { trackGrowthEvent } from "@/components/growth-tracker";

export function JoinCommunityLink({
  href,
  communityId,
  platform,
}: {
  href: string;
  communityId: string;
  platform: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="btn-primary mt-6 w-full justify-center py-4 text-base"
      onClick={() => trackGrowthEvent("join_click", communityId)}
    >
      Join on {platform} ↗
    </a>
  );
}
