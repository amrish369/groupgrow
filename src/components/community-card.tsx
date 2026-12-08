import type { Community } from "@/lib/sample-data";
export function CommunityCard({ item }: { item: Community }) {
  return <article className="card p-5">
    <div className="flex items-start justify-between gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/30 to-cyan-400/20 text-sm font-black">{item.initials}</div>
      <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">{item.platform}</span>
    </div>
    <h3 className="mt-5 text-lg font-bold">{item.name}</h3>
    <p className="mt-2 min-h-12 text-sm leading-6 text-zinc-400">{item.description}</p>
    <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-400"><span className="rounded-full bg-white/5 px-3 py-1">{item.category}</span><span className="rounded-full bg-white/5 px-3 py-1">{item.language}</span></div>
    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
      <span className="text-xs text-zinc-500">New listing preview</span>
      <button className="text-sm font-semibold text-white/90" disabled title="Live invite links will be enabled after backend moderation is implemented">View details ↗</button>
    </div>
  </article>;
}
