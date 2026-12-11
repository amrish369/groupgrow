"use client";

import { useState } from "react";

export function CommunityAvatar({
  name,
  initials,
  imageUrl,
  size = "card",
}: {
  name: string;
  initials: string;
  imageUrl?: string | null;
  size?: "card" | "detail";
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const dimensions = size === "detail" ? "h-16 w-16 text-lg" : "h-12 w-12 text-sm";

  return (
    <div
      className={`flex ${dimensions} shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500/30 to-cyan-400/20 font-black text-white`}
    >
      {imageUrl && !imageFailed ? (
        // The URL is restricted to the corresponding platform's public image CDN.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={`${name} profile`}
          width={size === "detail" ? 64 : 48}
          height={size === "detail" ? 64 : 48}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-label={`${name} profile image unavailable`}>{initials}</span>
      )}
    </div>
  );
}
