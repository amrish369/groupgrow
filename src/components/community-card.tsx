import { BadgeCheck } from "lucide-react";
import type { CommunityListing } from "@/lib/communities";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

export function CommunityCard({ item }: { item: CommunityListing }) {
  const platformLabel = item.platform === "telegram" ? "Telegram" : "WhatsApp";
  return <article className="card flex flex-col p-5">
    <div className="flex items-start justify-between gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/30 to-cyan-400/20 text-sm font-black">{initials(item.name)}</div>
      <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">{platformLabel} · {item.communityType === "channel" ? "Channel" : "Group"}</span>
    </div>
    <h3 className="mt-5 flex items-center gap-1.5 text-lg font-bold">{item.name}{item.verified && <BadgeCheck size={18} className="text-cyan-300" aria-label="Verified owner"/>}</h3>
    <p className="mt-2 line-clamp-3 min-h-12 text-sm leading-6 text-zinc-400">{item.description}</p>
    <div className="mb-5 mt-4 flex flex-wrap gap-2 text-xs text-zinc-400">
      {item.category && <span className="rounded-full bg-white/5 px-3 py-1">{item.category}</span>}
      <span className="rounded-full bg-white/5 px-3 py-1">{item.language}</span>
    </div>
    <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-4">
      <span className="text-xs text-zinc-500">{item.verified ? "Verified listing" : "Community listing"}</span>
      {item.inviteUrl
        ? <a href={item.inviteUrl} target="_blank" rel="noopener noreferrer nofollow" className="text-sm font-semibold text-white/90">Join ↗</a>
        : <span className="text-sm text-zinc-500" title="Sample listing">Preview</span>}
    </div>
  </article>;
}
