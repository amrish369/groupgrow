import Link from "next/link";
import type { CommunityCardData } from "@/lib/community-data";

export function CommunityCard({ item }: { item: CommunityCardData }) {
  return (
    <article className="card flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/30 to-cyan-400/20 text-sm font-black text-white">
          {item.initials}
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">
          {item.platform}
        </span>
      </div>

      <h3 className="mt-5 text-lg font-bold text-white">
        <Link href={`/community/${item.id}`} className="transition hover:text-violet-200">
          {item.name}
        </Link>
      </h3>
      <div className="mt-2 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full border border-white/10 px-2.5 py-1 text-zinc-400">{item.communityType}</span>
        {item.verified && <span className="rounded-full border border-emerald-400/20 bg-emerald-400/5 px-2.5 py-1 text-emerald-200">Verified</span>}
      </div>
      <p className="mt-2 min-h-12 text-sm leading-6 text-zinc-400">{item.description}</p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-400">
        <span className="rounded-full bg-white/5 px-3 py-1">{item.category}</span>
        <span className="rounded-full bg-white/5 px-3 py-1">{item.language}</span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-xs text-zinc-500">{item.membersLabel}</span>
        <Link
          href={`/community/${item.id}`}
          className="text-sm font-semibold text-white/90 transition hover:text-white"
          aria-label={`View details for ${item.name}`}
        >
          View details ↗
        </Link>
      </div>
    </article>
  );
}
